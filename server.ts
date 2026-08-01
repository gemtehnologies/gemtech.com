import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { Resend } from "resend";
import { createClient } from "@supabase/supabase-js";
import 'dotenv/config';

let supabaseUrl = process.env.SUPABASE_URL || '';
if (supabaseUrl.includes('/rest/v1')) supabaseUrl = supabaseUrl.split('/rest/v1')[0];
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

if (!supabaseUrl || !supabaseKey) {
  console.warn('⚠️ Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. The backend will fail to connect.');
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Ensure uploads directory exists
  const uploadsDir = path.join(process.cwd(), "public", "uploads");
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  app.use(express.json({ limit: '15mb' }));
  app.use('/uploads', express.static(uploadsDir));

  // File Upload API (Supabase Storage)
  app.post("/api/upload", async (req, res) => {
    try {
      const { fileName, fileData } = req.body;
      if (!fileData) return res.status(400).json({ error: "No file data provided" });

      const matches = fileData.match(/^data:image\/([a-zA-Z0-9\+\-\.]+);base64,(.+)$/);
      if (!matches || matches.length !== 3) {
        return res.status(400).json({ error: "Invalid base64 image format" });
      }

      const ext = matches[1] === 'svg+xml' ? 'svg' : matches[1];
      const contentType = ext === 'svg' ? 'image/svg+xml' : `image/${ext}`;
      const buffer = Buffer.from(matches[2], 'base64');

      const sanitizedName = (fileName || 'uploaded-logo').replace(/[^a-zA-Z0-9_-]/g, '_');
      const uniqueName = `${sanitizedName}-${Date.now()}.${ext}`;

      // Ensure bucket exists
      const { data: buckets } = await supabase.storage.listBuckets();
      const bucketExists = buckets?.find(b => b.name === 'uploads');
      if (!bucketExists) {
        await supabase.storage.createBucket('uploads', { public: true });
      }

      // Upload to Supabase
      const { data, error } = await supabase.storage
        .from('uploads')
        .upload(uniqueName, buffer, {
          contentType: contentType,
          upsert: true
        });

      if (error) {
        throw error;
      }

      const { data: publicUrlData } = supabase.storage
        .from('uploads')
        .getPublicUrl(uniqueName);

      res.json({ success: true, url: publicUrlData.publicUrl });
    } catch (err: any) {
      
      res.status(500).json({ error: err.message || "Failed to upload file" });
    }
  });

  // GET /api/content
  app.get("/api/content", async (req, res) => {
    const { data, error } = await supabase.from('site_content').select('*');
    if (error) return res.status(500).json({ error: error.message });
    
    const siteContent: any = {};
    if (data) {
      data.forEach(row => {
        siteContent[row.section_name] = row.content;
      });
    }
    res.json(siteContent);
  });

  // POST /api/content
  app.post("/api/content", async (req, res) => {
    const upserts = Object.keys(req.body).map(section => ({
      section_name: section,
      content: req.body[section],
      updated_at: new Date().toISOString()
    }));
    
    if (upserts.length > 0) {
      const { error } = await supabase.from('site_content').upsert(upserts);
      if (error) return res.status(500).json({ error: error.message });
    }
    res.json({ success: true, siteContent: req.body });
  });

  // POST /api/content/:section
  app.post("/api/content/:section", async (req, res) => {
    const section = req.params.section;
    const { error } = await supabase.from('site_content').upsert({
      section_name: section,
      content: req.body,
      updated_at: new Date().toISOString()
    });
    if (error) return res.status(500).json({ error: error.message });
    res.json({ success: true, section: req.body });
  });

  // GET /api/projects
  app.get("/api/projects", async (req, res) => {
    const { data, error } = await supabase.from('projects').select('*').order('created_at', { ascending: false });
    if (error) return res.status(500).json({ error: error.message });
    res.json(data || []);
  });

  // POST /api/projects
  app.post("/api/projects", async (req, res) => {
    const newProject = {
      id: Date.now().toString(),
      ...req.body,
      created_at: new Date().toISOString()
    };
    const { error } = await supabase.from('projects').insert([newProject]);
    if (error) return res.status(500).json({ error: error.message });
    res.json(newProject);
  });

  // PUT /api/projects/:id
  app.put("/api/projects/:id", async (req, res) => {
    const { id } = req.params;
    const { error } = await supabase.from('projects').update(req.body).eq('id', id);
    if (error) return res.status(500).json({ error: error.message });
    
    const { data } = await supabase.from('projects').select('*').eq('id', id).single();
    res.json(data);
  });

  // DELETE /api/projects/:id
  app.delete("/api/projects/:id", async (req, res) => {
    const { error } = await supabase.from('projects').delete().eq('id', req.params.id);
    if (error) return res.status(500).json({ error: error.message });
    res.json({ success: true });
  });

  // POST /api/contact
  app.post("/api/contact", async (req, res) => {
    const extraData = {
      company_name: req.body.company || '',
      location: req.body.location || '',
      budget: req.body.budget || '',
      isLiveChat: req.body.isLiveChat || false
    };

    const newMessage = {
      id: "msg-" + Date.now().toString(),
      date: new Date().toISOString(),
      status: "New",
      replies: [],
      user_messages: [],
      name: req.body.name || '',
      email: req.body.email || '',
      phone: req.body.phone || '',
      company: JSON.stringify(extraData),
      source: req.body.source || (req.body.isLiveChat ? 'Live Chat' : 'Contact Form'),
      project_type: req.body.projectType || req.body.project_type || 'General',
      subject: req.body.subject || 'New Inquiry',
      message: req.body.message || ''
    };

    const { error } = await supabase.from('messages').insert([newMessage]);
    if (error) return res.status(500).json({ error: error.message });
    
    // Map back for the frontend
    const returnMessage: any = { ...newMessage };
    returnMessage.userMessages = returnMessage.user_messages;
    delete returnMessage.user_messages;

    res.json({ success: true, message: "Message sent successfully", data: returnMessage });
    

  });

  // GET /api/messages
  app.get("/api/messages", async (req, res) => {
    const { data, error } = await supabase.from('messages').select('*').order('date', { ascending: false });
    if (error) return res.status(500).json({ error: error.message });
    
    // Map db fields to frontend fields
    const mapped = (data || []).map(msg => {
      let extra = { company_name: msg.company, location: '', budget: '', isLiveChat: false };
      try {
        if (msg.company && msg.company.startsWith('{')) {
          extra = JSON.parse(msg.company);
        }
      } catch (e) {}

      return {
        ...msg,
        userMessages: msg.user_messages,
        projectType: msg.project_type,
        company: extra.company_name,
        location: extra.location,
        budget: extra.budget,
        isLiveChat: extra.isLiveChat
      };
    });
    res.json(mapped);
  });

  // GET /api/messages/:id
  app.get("/api/messages/:id", async (req, res) => {
    const { id } = req.params;
    const { data, error } = await supabase.from('messages').select('*').eq('id', id).single();
    if (error || !data) return res.status(404).json({ error: "Message not found" });
    
    let extra = { company_name: data.company, location: '', budget: '', isLiveChat: false };
    try {
      if (data.company && data.company.startsWith('{')) {
        extra = JSON.parse(data.company);
      }
    } catch (e) {}

    res.json({
      ...data,
      userMessages: data.user_messages,
      projectType: data.project_type,
      company: extra.company_name,
      location: extra.location,
      budget: extra.budget,
      isLiveChat: extra.isLiveChat
    });
  });

  // POST /api/messages/:id/reply
  app.post("/api/messages/:id/reply", async (req, res) => {
    const { id } = req.params;
    const { subject, body, attachments } = req.body;
    
    const { data: msg, error: fetchErr } = await supabase.from('messages').select('email, name, replies').eq('id', id).single();
    if (fetchErr || !msg) return res.status(404).json({ error: "Message not found" });

    let emailWarning = null;
    // Send email using Resend if configured
    if (process.env.RESEND_API_KEY) {
      try {
        const resend = new Resend(process.env.RESEND_API_KEY);
        const fromEmail = process.env.RESEND_FROM_EMAIL || 'Contact <onboarding@resend.dev>';
        const { data, error: resendErr } = await resend.emails.send({
          from: fromEmail,
          to: msg.email,
          subject: subject,
          html: `<p>Hello ${msg.name},</p><p>${body.replace(/\n/g, '<br/>')}</p>`,
        });
        if (resendErr) {
          
          emailWarning = "Email not delivered: " + (resendErr.message || resendErr.name) + " (Verify domain in Resend to send to any address)";
        }
      } catch (err) {
        
        emailWarning = "Failed to send email: " + (err.message || err);
      }
    } else {
      emailWarning = "Resend API key not configured.";
    }

    const newReply = {
      id: "rep_" + Date.now().toString(),
      subject,
      body,
      attachments: attachments || [],
      sentAt: new Date().toISOString(),
      sentBy: 'Admin'
    };

    const updatedReplies = [...(msg.replies || []), newReply];
    
    const { error: updateErr } = await supabase.from('messages').update({ 
      replies: updatedReplies,
      status: 'Replied'
    }).eq('id', id);

    if (updateErr) return res.status(500).json({ error: updateErr.message });
    res.json({ success: true, reply: newReply, warning: emailWarning });
  });

  // POST /api/messages/:id/user-reply
  app.post("/api/messages/:id/user-reply", async (req, res) => {
    const { id } = req.params;
    const { text } = req.body;
    
    const { data: msg, error: fetchErr } = await supabase.from('messages').select('user_messages').eq('id', id).single();
    if (fetchErr || !msg) return res.status(404).json({ error: "Message not found" });

    const newUserReply = {
      id: "urep_" + Date.now().toString(),
      text,
      sentAt: new Date().toISOString()
    };

    const updatedUserMessages = [...(msg.user_messages || []), newUserReply];
    
    const { error: updateErr } = await supabase.from('messages').update({ 
      user_messages: updatedUserMessages
    }).eq('id', id);

    if (updateErr) return res.status(500).json({ error: updateErr.message });
    res.json({ success: true, userReply: newUserReply });
  });

  // PUT /api/messages/:id
  app.put("/api/messages/:id", async (req, res) => {
    const { id } = req.params;
    const updates = { ...req.body };
    if (updates.userMessages) {
      updates.user_messages = updates.userMessages;
      delete updates.userMessages;
    }
    
    const { error } = await supabase.from('messages').update(updates).eq('id', id);
    if (error) return res.status(500).json({ error: error.message });
    
    const { data } = await supabase.from('messages').select('*').eq('id', id).single();
    if (data) {
      res.json({ ...data, userMessages: data.user_messages });
    } else {
      res.json(updates);
    }
  });

  // DELETE /api/messages/:id
  app.delete("/api/messages/:id", async (req, res) => {
    const { error } = await supabase.from('messages').delete().eq('id', req.params.id);
    if (error) return res.status(500).json({ error: error.message });
    res.json({ success: true });
  });

  // POST /api/auth/login
  app.post("/api/auth/login", async (req, res) => {
    const { email, password } = req.body;
    
    // Admin array might be empty if first boot, the SQL inserts admin-1 by default
    const cleanEmail = (email || '').trim().toLowerCase();
    
    const { data: admin, error } = await supabase
      .from('admins')
      .select('*')
      .ilike('email', cleanEmail)
      .single();

    if (error || !admin) {
      return res.status(401).json({ error: "Invalid credentials: No account found with this email" });
    }
    
    if (admin.status === "Inactive") {
      return res.status(403).json({ error: "Your admin account has been deactivated. Please contact Super Admin." });
    }
    
    if (admin.password !== password) {
      return res.status(401).json({ error: "Invalid credentials: Incorrect password" });
    }
    
    const { password: _, ...userWithoutPassword } = admin;
    res.json({
      token: `token-${admin.id}-${Date.now()}`,
      user: userWithoutPassword
    });
  });

  // POST /api/auth/forgot-password
  app.post("/api/auth/forgot-password", async (req, res) => {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: "Email address is required" });

    const cleanEmail = email.trim().toLowerCase();
    const { data: admin } = await supabase.from('admins').select('*').ilike('email', cleanEmail).single();
    
    if (!admin) {
      return res.status(404).json({ error: "No admin account found with this email address." });
    }
    
    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 15 * 60 * 1000;
    
    await supabase.from('reset_tokens').upsert({
      email: cleanEmail,
      code: resetCode,
      expires_at: expiresAt
    });
    
    res.json({
      success: true,
      message: `Verification reset code generated for ${admin.email}.`,
      code: resetCode
    });
  });

  // POST /api/auth/verify-reset-code
  app.post("/api/auth/verify-reset-code", async (req, res) => {
    const { email, code } = req.body;
    const cleanEmail = (email || '').trim().toLowerCase();
    
    const { data: record } = await supabase.from('reset_tokens').select('*').eq('email', cleanEmail).single();
    
    if (!record || record.code !== (code || '').trim()) {
      return res.status(400).json({ error: "Invalid or expired 6-digit reset code." });
    }
    if (Date.now() > record.expires_at) {
      await supabase.from('reset_tokens').delete().eq('email', cleanEmail);
      return res.status(400).json({ error: "Reset code has expired. Please request a new code." });
    }
    
    res.json({ success: true, message: "Reset code verified successfully." });
  });

  // POST /api/auth/reset-password
  app.post("/api/auth/reset-password", async (req, res) => {
    const { email, code, newPassword } = req.body;
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ error: "New password must be at least 6 characters long." });
    }
    
    const cleanEmail = (email || '').trim().toLowerCase();
    const { data: record } = await supabase.from('reset_tokens').select('*').eq('email', cleanEmail).single();
    
    if (!record || record.code !== (code || '').trim()) {
      return res.status(400).json({ error: "Invalid verification code." });
    }
    if (Date.now() > record.expires_at) {
      return res.status(400).json({ error: "Reset code expired." });
    }
    
    const { error: updateError } = await supabase.from('admins').update({ password: newPassword }).eq('email', cleanEmail);
    if (updateError) {
      return res.status(500).json({ error: "Failed to update password." });
    }
    
    await supabase.from('reset_tokens').delete().eq('email', cleanEmail);
    res.json({ success: true, message: "Password reset successfully! You can now log in with your new password." });
  });

  // GET /api/admins
  app.get("/api/admins", async (req, res) => {
    const { data, error } = await supabase.from('admins').select('*').order('created_at', { ascending: true });
    if (error) return res.status(500).json({ error: error.message });
    
    const safeAdmins = (data || []).map(({ password, ...a }) => ({
      ...a,
      hasPassword: Boolean(password)
    }));
    res.json(safeAdmins);
  });

  // POST /api/admins
  app.post("/api/admins", async (req, res) => {
    const { name, email, password, role, permissions, status } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: "Name, email, and password are required." });
    }
    
    const cleanEmail = email.trim().toLowerCase();
    const { data: existing } = await supabase.from('admins').select('id').ilike('email', cleanEmail).maybeSingle();
    
    if (existing) {
      return res.status(400).json({ error: "An admin with this email address already exists." });
    }
    
    const newAdmin = {
      id: `admin-${Date.now()}`,
      name: name.trim(),
      email: cleanEmail,
      password: password.trim(),
      role: role || "Content Editor",
      permissions: Array.isArray(permissions) ? permissions : ["projects", "content"],
      status: status || "Active",
      created_at: new Date().toISOString()
    };
    
    const { error } = await supabase.from('admins').insert([newAdmin]);
    if (error) return res.status(500).json({ error: error.message });
    
    const { password: _, ...safeNewAdmin } = newAdmin;
    res.json(safeNewAdmin);
  });

  // PUT /api/admins/:id
  app.put("/api/admins/:id", async (req, res) => {
    const { id } = req.params;
    const { name, email, password, role, permissions, status } = req.body;
    
    const { data: currentAdmin, error: fetchError } = await supabase.from('admins').select('*').eq('id', id).single();
    if (fetchError || !currentAdmin) return res.status(404).json({ error: "Admin user not found." });
    
    const updates: any = {};
    if (email && email.trim().toLowerCase() !== currentAdmin.email.toLowerCase()) {
      const cleanEmail = email.trim().toLowerCase();
      const { data: emailTaken } = await supabase.from('admins').select('id').neq('id', id).ilike('email', cleanEmail).maybeSingle();
      if (emailTaken) {
        return res.status(400).json({ error: "Email address is already used by another admin." });
      }
      updates.email = cleanEmail;
    }
    
    if (name) updates.name = name.trim();
    if (role) updates.role = role;
    if (Array.isArray(permissions)) updates.permissions = permissions;
    if (status) updates.status = status;
    if (password && password.trim().length > 0) updates.password = password.trim();
    
    const { error: updateError } = await supabase.from('admins').update(updates).eq('id', id);
    if (updateError) return res.status(500).json({ error: updateError.message });
    
    const { data: updatedAdmin } = await supabase.from('admins').select('*').eq('id', id).single();
    const { password: _, ...safeAdmin } = updatedAdmin || currentAdmin;
    res.json(safeAdmin);
  });

  // DELETE /api/admins/:id
  app.delete("/api/admins/:id", async (req, res) => {
    const { id } = req.params;
    if (id === "admin-1") {
      return res.status(403).json({ error: "Primary Super Admin account cannot be deleted." });
    }
    
    const { error } = await supabase.from('admins').delete().eq('id', id);
    if (error) return res.status(500).json({ error: error.message });
    
    res.json({ success: true, message: "Admin account deleted successfully." });
  });


  // ============================================
  // NEWSLETTER API ROUTES
  // ============================================

                      // GET /api/newsletter/subscribers
  app.get("/api/newsletter/subscribers", async (req, res) => {
    const { data, error } = await supabase.from('newsletter_subscribers').select('*').order('date', { ascending: false });
    if (error) return res.status(500).json({ error: error.message });
    res.json(data || []);
  });

  // GET /api/newsletter/campaigns
  app.get("/api/newsletter/campaigns", async (req, res) => {
    const { data, error } = await supabase.from('newsletter_campaigns').select('*').order('sentat', { ascending: false });
    if (error) return res.status(500).json({ error: error.message });
    res.json(data || []);
  });


  // DELETE /api/newsletter/campaigns/:id
  app.delete("/api/newsletter/campaigns/:id", async (req, res) => {
    const { id } = req.params;
    const { error } = await supabase.from('newsletter_campaigns').delete().eq('id', id);
    if (error) return res.status(500).json({ error: error.message });
    res.json({ success: true });
  });

  // POST /api/newsletter/subscribe (Public)

  app.post("/api/newsletter/subscribe", async (req, res) => {
    const { email, source } = req.body;
    if (!email) return res.status(400).json({ error: "Email is required" });

    // Check if exists
    const { data: existing } = await supabase.from('newsletter_subscribers').select('id').eq('email', email).single();
    if (existing) {
      return res.status(400).json({ error: "Email is already subscribed." });
    }

    const newSubscriber = {
      id: "sub_" + Date.now() + "_" + Math.random().toString(36).substr(2, 5),
      email,
      source: source || 'Website Footer',
      status: 'Active',
      date: new Date().toISOString()
    };

    const { error } = await supabase.from('newsletter_subscribers').insert([newSubscriber]);
    if (error) return res.status(500).json({ error: error.message });

    res.json({ success: true, message: "Successfully subscribed to newsletter!", subscriber: newSubscriber });
  });

  // POST /api/newsletter/subscribers (Admin manually add)
  app.post("/api/newsletter/subscribers", async (req, res) => {
    const { email, source } = req.body;
    if (!email) return res.status(400).json({ error: "Email is required" });

    const { data: existing } = await supabase.from('newsletter_subscribers').select('id').eq('email', email).single();
    if (existing) {
      return res.status(400).json({ error: "Email is already subscribed." });
    }

    const newSubscriber = {
      id: "sub_" + Date.now() + "_" + Math.random().toString(36).substr(2, 5),
      email,
      source: source || 'Admin Manual Add',
      status: 'Active',
      date: new Date().toISOString()
    };

    const { error } = await supabase.from('newsletter_subscribers').insert([newSubscriber]);
    if (error) return res.status(500).json({ error: error.message });

    res.json({ success: true, message: "Successfully subscribed to newsletter!", subscriber: newSubscriber });
  });

  // DELETE /api/newsletter/subscribers/:id
  app.delete("/api/newsletter/subscribers/:id", async (req, res) => {
    const { id } = req.params;
    const { error } = await supabase.from('newsletter_subscribers').delete().eq('id', id);
    if (error) return res.status(500).json({ error: error.message });
    res.json({ success: true });
  });

  // POST /api/newsletter/subscribers/bulk-delete
  app.post("/api/newsletter/subscribers/bulk-delete", async (req, res) => {
    const { ids } = req.body;
    if (!Array.isArray(ids)) return res.status(400).json({ error: "Invalid data" });
    const { error } = await supabase.from('newsletter_subscribers').delete().in('id', ids);
    if (error) return res.status(500).json({ error: error.message });
    res.json({ success: true });
  });

  // POST /api/newsletter/send
  app.post("/api/newsletter/send", async (req, res) => {
    const { subject, content, attachments } = req.body;
    if (!subject || !content) return res.status(400).json({ error: "Subject and content are required" });

    // Fetch active subscribers
    const { data: subscribers, error: fetchErr } = await supabase.from('newsletter_subscribers').select('email').eq('status', 'Active');
    if (fetchErr) return res.status(500).json({ error: fetchErr.message });
    
    // Filter for valid email addresses
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const recipientEmails = (subscribers || [])
      .map(s => s.email)
      .filter(email => emailRegex.test(email));

    let emailWarning = null;
    // Send email using Resend if configured
    if (process.env.RESEND_API_KEY && recipientEmails.length > 0) {
      try {
        const resend = new Resend(process.env.RESEND_API_KEY);
        const fromEmail = process.env.RESEND_FROM_EMAIL || 'Newsletter <onboarding@resend.dev>';
        
        // Resend recommends using the Batch API for newsletters, but for small lists bcc works.
        // We will chunk it if needed, or just send to the first 50.
        const bccList = recipientEmails.slice(0, 50); // Resend limits bcc to 50
        
        const { data, error: resendErr } = await resend.emails.send({
          from: fromEmail,
          to: bccList, // Use the recipients directly so test emails to the verified address work
          subject: subject,
          html: `<p>${content.replace(/\n/g, '<br/>')}</p>`,
        });
        if (resendErr) {
          
          emailWarning = "Emails not delivered: " + (resendErr.message || resendErr.name) + " (Verify domain in Resend to send to any address)";
        }
      } catch (err) {
        
        emailWarning = "Failed to send newsletter: " + (err.message || err);
      }
    } else {
      emailWarning = "Resend API key not configured or no active subscribers.";
    }

    const newCampaign = {
      id: "camp_" + Date.now() + "_" + Math.random().toString(36).substr(2, 5),
      subject,
      content,
      attachments: attachments || [],
      sentat: new Date().toISOString(),
      recipientcount: recipientEmails.length,
      recipientemails: JSON.stringify(recipientEmails)
    };

    const { error: insertErr } = await supabase.from('newsletter_campaigns').insert([newCampaign]);
    if (insertErr) return res.status(500).json({ error: insertErr.message });

    res.json({ success: true, campaign: newCampaign, warning: emailWarning });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
