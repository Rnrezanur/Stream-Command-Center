const { QueueClient } = require("@vercel/queue");
const { processScheduledPostById } = require("../server");

const queue = new QueueClient();

module.exports = queue.handleNodeCallback(async (message) => {
  const postId = message?.payload?.postId;
  if (!postId) throw new Error("Scheduled post queue message is missing its post ID");
  await processScheduledPostById(postId);
});
