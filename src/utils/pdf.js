import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

export async function createAndUploadLicensePDF({ orderId, buyerName, buyerEmail, items }) {
  const doc = new PDFDocument();
  const tmpPath = path.join('/tmp', `license-${orderId}.pdf`);
  const stream = fs.createWriteStream(tmpPath);
  doc.pipe(stream);

  doc.fontSize(20).text('License Certificate', { align: 'center' });
  doc.moveDown();
  doc.fontSize(12).text(`Order: ${orderId}`);
  doc.text(`Buyer: ${buyerName} <${buyerEmail}>`);
  doc.moveDown();
  doc.text('Licensed Items:');
  items.forEach((it, idx) => doc.text(`${idx + 1}. ${it.beat.title} - $${it.price.toFixed(2)}`));
  doc.moveDown();
  doc.text('Terms: Non-exclusive license for streaming, YouTube, live shows up to 1,000 attendees, 500k streams cap. Credit "Prod. by Mr. Beatz". No reselling or redistribution of stems.');
  doc.end();

  await new Promise((r) => stream.on('finish', r));

  const upload = await cloudinary.uploader.upload(tmpPath, {
    folder: process.env.CLOUDINARY_LICENSE_FOLDER || 'licenses',
    resource_type: 'raw',
    use_filename: true,
    unique_filename: false
  });

  return upload.secure_url;
}
