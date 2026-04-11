import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';

const PDF_DIR = './pdfs';

// Ensure PDF directory exists
if (!fs.existsSync(PDF_DIR)) {
  fs.mkdirSync(PDF_DIR, { recursive: true });
}

export async function generatePDF({ projectId, title, content }) {
  return new Promise((resolve, reject) => {
    try {
      const filename = `report-${projectId}-${Date.now()}.pdf`;
      const filepath = path.join(PDF_DIR, filename);
      
      const doc = new PDFDocument();
      const stream = fs.createWriteStream(filepath);
      
      doc.pipe(stream);
      
      // Title
      doc.fontSize(20).font('Helvetica-Bold').text(title, { align: 'center' });
      doc.moveDown();
      
      // Content
      doc.fontSize(12).font('Helvetica').text(content);
      doc.moveDown();
      
      // Footer
      doc.fontSize(10).font('Helvetica').text(`Generated: ${new Date().toLocaleString()}`, { align: 'center' });
      
      doc.end();
      
      stream.on('finish', () => {
        resolve(`/pdfs/${filename}`);
      });
      
      stream.on('error', reject);
      doc.on('error', reject);
    } catch (error) {
      reject(error);
    }
  });
}

export async function generateSolarAnalysisReport({ projectId, projectData, calculations }) {
  const content = `
SOLAR DESIGN ANALYSIS REPORT
Project ID: ${projectId}
Date: ${new Date().toLocaleDateString()}

PROJECT DETAILS
Location: ${projectData.location}
Coordinates: ${projectData.latitude}, ${projectData.longitude}
System Type: ${projectData.arrayType}

KEY METRICS
Total Panels: ${projectData.components?.length || 0}
Estimated Annual Production: ${calculations.annualProduction || 'N/A'} kWh
System Efficiency: ${calculations.efficiency || 'N/A'}%
ROI Period: ${calculations.roiPeriod || 'N/A'} years

RECOMMENDATIONS
- Regular maintenance to ensure optimal performance
- Monitor system output regularly
- Consider battery storage for energy management
- Review expansion options annually
  `.trim();
  
  return generatePDF({ projectId, title: 'Solar Design Report', content });
}
