const vision = require("@google-cloud/vision");

const client = new vision.ImageAnnotatorClient();

async function extractTimetableText(imageBuffer) {
  const [result] = await client.textDetection({
    image: {
      content: imageBuffer
    }
  });

  const text = result.fullTextAnnotation?.text || result.textAnnotations?.[0]?.description || "";
  return text.trim();
}

module.exports = {
  extractTimetableText
};
