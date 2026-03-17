// In-memory data store
const store = {
  users: [
    {
      id: 'user-1',
      email: 'test@gmail.com',
      password: 'test@123',
      name: 'Test User',
      resumeText: null,
      resumeFileName: null,
      resumeUploadedAt: null,
    },
  ],

  applications: [],
  // { id, userId, jobId, jobTitle, company, status, appliedAt, timeline: [{status, timestamp}] }

  conversationHistory: {},
  // userId -> [{ role, content }]
};

export function getUser(email) {
  return store.users.find((u) => u.email === email);
}

export function getUserById(id) {
  return store.users.find((u) => u.id === id);
}

export function updateResume(userId, text, fileName) {
  const user = getUserById(userId);
  if (user) {
    user.resumeText = text;
    user.resumeFileName = fileName;
    user.resumeUploadedAt = new Date().toISOString();
  }
  return user;
}

export function getApplications(userId) {
  return store.applications.filter((a) => a.userId === userId);
}

export function addApplication(app) {
  store.applications.push(app);
  return app;
}

export function updateApplicationStatus(appId, userId, status) {
  const app = store.applications.find((a) => a.id === appId && a.userId === userId);
  if (app) {
    app.status = status;
    app.timeline.push({ status, timestamp: new Date().toISOString() });
  }
  return app;
}

export function getConversationHistory(userId) {
  return store.conversationHistory[userId] || [];
}

export function addToConversationHistory(userId, message) {
  if (!store.conversationHistory[userId]) {
    store.conversationHistory[userId] = [];
  }
  store.conversationHistory[userId].push(message);
  // Keep last 20 messages
  if (store.conversationHistory[userId].length > 20) {
    store.conversationHistory[userId] = store.conversationHistory[userId].slice(-20);
  }
}

export default store;
