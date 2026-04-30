"use client";

// Export the exact print HTML as a pixel-perfect PDF
export async function downloadReceiptHtmlAsPdf(htmlString: string, fileName: string): Promise<void> {
  const { jsPDF } = await import('jspdf');
  const html2canvas = (await import('html2canvas')).default;

  const sanitizedName = (fileName || 'receipt')
    .replace(/[^a-zA-Z0-9_\-\.]/g, '_')
    .replace(/\.pdf$/i, '') + '.pdf';

  // Create an offscreen iframe to render the HTML with its own document
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.top = '-9999px';
  iframe.style.left = '-9999px';
  iframe.style.width = '794px'; // A4 width in pixels at 96 DPI
  iframe.style.height = '1400px'; // Increased height to ensure labels are visible
  iframe.style.border = 'none';
  iframe.style.visibility = 'hidden';
  document.body.appendChild(iframe);

  const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
  if (!iframeDoc) {
    document.body.removeChild(iframe);
    throw new Error('Failed to create PDF: cannot access iframe document');
  }

  // Write the server-generated HTML into the iframe document with proper DOCTYPE and meta tags
  iframeDoc.open();
  iframeDoc.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <style>
        @page {
          size: A4;
          margin: 0.5in;
        }
        body { 
          margin: 0; 
          padding: 20px;
          padding-bottom: 150px;
          font-family: Arial, sans-serif;
          background: white;
          -webkit-print-color-adjust: exact;
          color-adjust: exact;
        }
        * {
          -webkit-print-color-adjust: exact;
          color-adjust: exact;
        }
        table {
          border-collapse: collapse;
          width: 100%;
          margin-bottom: 90px;
        }
        table, th, td {
          border: 1px solid black;
        }
        th, td {
          padding: 8px;
          text-align: left;
        }
      </style>
    </head>
    <body>
      ${htmlString}
    </body>
    </html>
  `);
  iframeDoc.close();

  // Wait for the iframe to finish loading and all styles/images to apply
  await new Promise<void>((resolve) => {
    const checkReady = () => {
      if (iframe.contentWindow?.document?.readyState === 'complete') {
        // Give extra time for styles to render
        setTimeout(() => resolve(), 1000);
      } else {
        setTimeout(checkReady, 100);
      }
    };
    
    if (iframe.contentWindow?.document?.readyState === 'complete') {
      setTimeout(() => resolve(), 1000);
    } else {
      iframe.onload = checkReady;
      checkReady();
    }
  });

  const contentEl = iframe.contentDocument?.body;
  if (!contentEl) {
    document.body.removeChild(iframe);
    throw new Error('Failed to create PDF: iframe content missing');
  }

  // Create PDF with A4 dimensions
  const doc = new jsPDF({ 
    unit: 'pt', 
    format: 'a4',
    orientation: 'portrait'
  });

  // Ensure html2canvas is available globally
  (window as any).html2canvas = html2canvas;
  if (iframe.contentWindow) {
    (iframe.contentWindow as any).html2canvas = html2canvas;
  }

  try {
    // Use html2canvas to capture the content first, then add to PDF
    const canvas = await html2canvas(contentEl, {
      scale: 2, // Higher scale for better quality
      useCORS: true,
      allowTaint: false,
      backgroundColor: '#ffffff',
      logging: false,
      width: contentEl.scrollWidth,
      height: contentEl.scrollHeight,
      windowWidth: 794, // A4 width
      windowHeight: 1123, // A4 height
    });

    // Calculate dimensions to fit A4 page
    const imgWidth = 595.28; // A4 width in points
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    const pageHeight = 841.89; // A4 height in points

    let yPosition = 0;

    // Add pages as needed
    while (yPosition < imgHeight) {
      const pageCanvas = document.createElement('canvas');
      const pageCtx = pageCanvas.getContext('2d');
      
      pageCanvas.width = canvas.width;
      pageCanvas.height = Math.min(canvas.height - (yPosition * canvas.width / imgWidth), canvas.width * pageHeight / imgWidth);
      
      if (pageCtx) {
        pageCtx.drawImage(
          canvas,
          0, yPosition * canvas.width / imgWidth,
          canvas.width, pageCanvas.height,
          0, 0,
          canvas.width, pageCanvas.height
        );
      }

      const pageImgData = pageCanvas.toDataURL('image/png');
      
      if (yPosition > 0) {
        doc.addPage();
      }
      
      doc.addImage(pageImgData, 'PNG', 0, 0, imgWidth, Math.min(pageHeight, imgHeight - yPosition));
      yPosition += pageHeight;
    }

    // Save the PDF
    doc.save(sanitizedName);
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw error;
  } finally {
    // Clean up
    document.body.removeChild(iframe);
  }
}