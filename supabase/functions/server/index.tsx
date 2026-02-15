import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js@2";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Create Supabase client
const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
);

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-c711b436/health", (c) => {
  return c.json({ status: "ok" });
});

// ==================== AUTH ROUTES ====================

// Sign up
app.post("/make-server-c711b436/auth/signup", async (c) => {
  try {
    const { email, password, name, role } = await c.req.json();
    
    if (!email || !password || !name || !role) {
      return c.json({ error: "Missing required fields" }, 400);
    }

    if (!["student", "faculty", "moderator"].includes(role)) {
      return c.json({ error: "Invalid role" }, 400);
    }

    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name, role, status: 'online' },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true
    });

    if (error) {
      console.log("Signup error:", error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ user: data.user });
  } catch (error) {
    console.log("Signup error:", error);
    return c.json({ error: "Failed to sign up" }, 500);
  }
});

// Update profile
app.post("/make-server-c711b436/auth/update-profile", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const updates = await c.req.json();
    
    // Update user metadata
    const { data, error } = await supabase.auth.admin.updateUserById(
      user.id,
      {
        user_metadata: {
          ...user.user_metadata,
          ...updates,
        },
      }
    );

    if (error) {
      console.log("Update profile error:", error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ success: true, user: data.user });
  } catch (error) {
    console.log("Update profile error:", error);
    return c.json({ error: "Failed to update profile" }, 500);
  }
});

// ==================== MESSAGING ROUTES ====================

// Get all channels
app.get("/make-server-c711b436/channels", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const channels = await kv.getByPrefix("channel:");
    return c.json({ channels: channels || [] });
  } catch (error) {
    console.log("Get channels error:", error);
    return c.json({ error: "Failed to get channels" }, 500);
  }
});

// Create channel
app.post("/make-server-c711b436/channels", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const { name, description, isPrivate } = await c.req.json();
    
    const channelId = crypto.randomUUID();
    const channel = {
      id: channelId,
      name,
      description,
      isPrivate: isPrivate || false,
      createdBy: user.id,
      createdAt: new Date().toISOString(),
      members: [user.id]
    };

    await kv.set(`channel:${channelId}`, channel);
    return c.json({ channel });
  } catch (error) {
    console.log("Create channel error:", error);
    return c.json({ error: "Failed to create channel" }, 500);
  }
});

// Get messages for a channel
app.get("/make-server-c711b436/channels/:channelId/messages", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const channelId = c.req.param('channelId');
    const messages = await kv.getByPrefix(`message:${channelId}:`);
    
    // Sort by timestamp
    const sortedMessages = (messages || []).sort((a: any, b: any) => 
      new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );

    return c.json({ messages: sortedMessages });
  } catch (error) {
    console.log("Get messages error:", error);
    return c.json({ error: "Failed to get messages" }, 500);
  }
});

// Send message to channel
app.post("/make-server-c711b436/channels/:channelId/messages", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const channelId = c.req.param('channelId');
    const { content } = await c.req.json();

    const messageId = crypto.randomUUID();
    const message = {
      id: messageId,
      channelId,
      userId: user.id,
      userName: user.user_metadata.name,
      content,
      timestamp: new Date().toISOString()
    };

    await kv.set(`message:${channelId}:${messageId}`, message);
    return c.json({ message });
  } catch (error) {
    console.log("Send message error:", error);
    return c.json({ error: "Failed to send message" }, 500);
  }
});

// Get direct messages
app.get("/make-server-c711b436/direct-messages/:otherUserId", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const otherUserId = c.req.param('otherUserId');
    const conversationId = [user.id, otherUserId].sort().join(':');
    
    const messages = await kv.getByPrefix(`dm:${conversationId}:`);
    const sortedMessages = (messages || []).sort((a: any, b: any) => 
      new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );

    return c.json({ messages: sortedMessages });
  } catch (error) {
    console.log("Get direct messages error:", error);
    return c.json({ error: "Failed to get direct messages" }, 500);
  }
});

// Send direct message
app.post("/make-server-c711b436/direct-messages/:otherUserId", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const otherUserId = c.req.param('otherUserId');
    const { content } = await c.req.json();

    const conversationId = [user.id, otherUserId].sort().join(':');
    const messageId = crypto.randomUUID();
    
    const message = {
      id: messageId,
      conversationId,
      senderId: user.id,
      senderName: user.user_metadata.name,
      recipientId: otherUserId,
      content,
      timestamp: new Date().toISOString()
    };

    await kv.set(`dm:${conversationId}:${messageId}`, message);
    return c.json({ message });
  } catch (error) {
    console.log("Send direct message error:", error);
    return c.json({ error: "Failed to send direct message" }, 500);
  }
});

// ==================== ATTENDANCE ROUTES ====================

// Get attendance records
app.get("/make-server-c711b436/attendance", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const role = user.user_metadata.role;
    let records = [];

    if (role === 'student') {
      // Students see their own attendance
      records = await kv.getByPrefix(`attendance:${user.id}:`);
    } else if (role === 'faculty' || role === 'moderator') {
      // Faculty and moderators see all attendance
      records = await kv.getByPrefix('attendance:');
    }

    return c.json({ records: records || [] });
  } catch (error) {
    console.log("Get attendance error:", error);
    return c.json({ error: "Failed to get attendance" }, 500);
  }
});

// Mark attendance (faculty only)
app.post("/make-server-c711b436/attendance", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    if (user.user_metadata.role !== 'faculty' && user.user_metadata.role !== 'moderator') {
      return c.json({ error: "Only faculty can mark attendance" }, 403);
    }

    const { studentId, courseName, date, status } = await c.req.json();
    
    const recordId = crypto.randomUUID();
    const record = {
      id: recordId,
      studentId,
      courseName,
      date,
      status, // present, absent, late
      markedBy: user.id,
      markedAt: new Date().toISOString()
    };

    await kv.set(`attendance:${studentId}:${recordId}`, record);
    return c.json({ record });
  } catch (error) {
    console.log("Mark attendance error:", error);
    return c.json({ error: "Failed to mark attendance" }, 500);
  }
});

// ==================== TIMETABLE ROUTES ====================

// Get timetable
app.get("/make-server-c711b436/timetable", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const role = user.user_metadata.role;
    let classes = [];

    if (role === 'student') {
      classes = await kv.getByPrefix(`timetable:student:${user.id}:`);
    } else if (role === 'faculty') {
      classes = await kv.getByPrefix(`timetable:faculty:${user.id}:`);
    } else if (role === 'moderator') {
      classes = await kv.getByPrefix('timetable:');
    }

    return c.json({ classes: classes || [] });
  } catch (error) {
    console.log("Get timetable error:", error);
    return c.json({ error: "Failed to get timetable" }, 500);
  }
});

// Create timetable entry (faculty and moderator)
app.post("/make-server-c711b436/timetable", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    if (user.user_metadata.role === 'student') {
      return c.json({ error: "Students cannot create timetable entries" }, 403);
    }

    const { courseName, day, startTime, endTime, room, students } = await c.req.json();
    
    const classId = crypto.randomUUID();
    const classEntry = {
      id: classId,
      courseName,
      day,
      startTime,
      endTime,
      room,
      facultyId: user.id,
      facultyName: user.user_metadata.name,
      createdAt: new Date().toISOString()
    };

    // Save for faculty
    await kv.set(`timetable:faculty:${user.id}:${classId}`, classEntry);

    // Save for each student
    if (students && Array.isArray(students)) {
      for (const studentId of students) {
        await kv.set(`timetable:student:${studentId}:${classId}`, classEntry);
      }
    }

    return c.json({ class: classEntry });
  } catch (error) {
    console.log("Create timetable error:", error);
    return c.json({ error: "Failed to create timetable entry" }, 500);
  }
});

// ==================== CLUBS ROUTES ====================

// Get all clubs
app.get("/make-server-c711b436/clubs", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const clubs = await kv.getByPrefix('club:');
    return c.json({ clubs: clubs || [] });
  } catch (error) {
    console.log("Get clubs error:", error);
    return c.json({ error: "Failed to get clubs" }, 500);
  }
});

// Create club
app.post("/make-server-c711b436/clubs", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const { name, description, category } = await c.req.json();
    
    const clubId = crypto.randomUUID();
    const club = {
      id: clubId,
      name,
      description,
      category,
      createdBy: user.id,
      createdByName: user.user_metadata.name,
      members: [user.id],
      createdAt: new Date().toISOString()
    };

    await kv.set(`club:${clubId}`, club);
    return c.json({ club });
  } catch (error) {
    console.log("Create club error:", error);
    return c.json({ error: "Failed to create club" }, 500);
  }
});

// Join club
app.post("/make-server-c711b436/clubs/:clubId/join", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const clubId = c.req.param('clubId');
    const club = await kv.get(`club:${clubId}`);

    if (!club) {
      return c.json({ error: "Club not found" }, 404);
    }

    if (!club.members.includes(user.id)) {
      club.members.push(user.id);
      await kv.set(`club:${clubId}`, club);
    }

    return c.json({ club });
  } catch (error) {
    console.log("Join club error:", error);
    return c.json({ error: "Failed to join club" }, 500);
  }
});

// Get club activities
app.get("/make-server-c711b436/clubs/:clubId/activities", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const clubId = c.req.param('clubId');
    const activities = await kv.getByPrefix(`activity:${clubId}:`);
    
    return c.json({ activities: activities || [] });
  } catch (error) {
    console.log("Get club activities error:", error);
    return c.json({ error: "Failed to get club activities" }, 500);
  }
});

// Create club activity
app.post("/make-server-c711b436/clubs/:clubId/activities", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const clubId = c.req.param('clubId');
    const { title, description, date, location } = await c.req.json();
    
    const activityId = crypto.randomUUID();
    const activity = {
      id: activityId,
      clubId,
      title,
      description,
      date,
      location,
      createdBy: user.id,
      createdByName: user.user_metadata.name,
      createdAt: new Date().toISOString()
    };

    await kv.set(`activity:${clubId}:${activityId}`, activity);
    return c.json({ activity });
  } catch (error) {
    console.log("Create club activity error:", error);
    return c.json({ error: "Failed to create club activity" }, 500);
  }
});

// ==================== SPORTS MEETUPS ROUTES ====================

// Get all sports meetups
app.get("/make-server-c711b436/sports", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const meetups = await kv.getByPrefix('sports:');
    return c.json({ meetups: meetups || [] });
  } catch (error) {
    console.log("Get sports meetups error:", error);
    return c.json({ error: "Failed to get sports meetups" }, 500);
  }
});

// Create sports meetup
app.post("/make-server-c711b436/sports", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const { sport, date, time, location, maxParticipants } = await c.req.json();
    
    const meetupId = crypto.randomUUID();
    const meetup = {
      id: meetupId,
      sport,
      date,
      time,
      location,
      maxParticipants,
      organizer: user.id,
      organizerName: user.user_metadata.name,
      participants: [user.id],
      createdAt: new Date().toISOString()
    };

    await kv.set(`sports:${meetupId}`, meetup);
    return c.json({ meetup });
  } catch (error) {
    console.log("Create sports meetup error:", error);
    return c.json({ error: "Failed to create sports meetup" }, 500);
  }
});

// Join sports meetup
app.post("/make-server-c711b436/sports/:meetupId/join", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const meetupId = c.req.param('meetupId');
    const meetup = await kv.get(`sports:${meetupId}`);

    if (!meetup) {
      return c.json({ error: "Meetup not found" }, 404);
    }

    if (meetup.participants.length >= meetup.maxParticipants) {
      return c.json({ error: "Meetup is full" }, 400);
    }

    if (!meetup.participants.includes(user.id)) {
      meetup.participants.push(user.id);
      await kv.set(`sports:${meetupId}`, meetup);
    }

    return c.json({ meetup });
  } catch (error) {
    console.log("Join sports meetup error:", error);
    return c.json({ error: "Failed to join sports meetup" }, 500);
  }
});

// ==================== USER ROUTES ====================

// Get all users (for messaging)
app.get("/make-server-c711b436/users", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    // Get all users from the system
    const { data: users, error } = await supabase.auth.admin.listUsers();

    if (error) {
      console.log("List users error:", error);
      return c.json({ error: "Failed to list users" }, 500);
    }

    const userList = users.users.map(u => ({
      id: u.id,
      email: u.email,
      name: u.user_metadata.name,
      role: u.user_metadata.role,
      avatar: u.user_metadata.avatar,
      status: u.user_metadata.status || 'online'
    }));

    return c.json({ users: userList });
  } catch (error) {
    console.log("Get users error:", error);
    return c.json({ error: "Failed to get users" }, 500);
  }
});

Deno.serve(app.fetch);