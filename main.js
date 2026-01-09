// TURN OFF "Ask where to save each file before downloading" & "Show downloads when they're done" FROM chrome://settings/downloads
// ALLOW POP-UPS & MULTIPLE FILE DOWNLOADS

(async function() {
  const resourceLinks = Array.from(document.querySelectorAll('a.aalink.stretched-link[href*="mod/resource/view.php"]'));
  
  if (resourceLinks.length === 0) {
    console.log('No resource links found on this page.');
    return;
  }
  
  console.log(`Found ${resourceLinks.length} resource(s).`);
  console.log('Starting downloads...\n');
  
  for (let i = 0; i < resourceLinks.length; i++) {
    const link = resourceLinks[i];
    const title = link.querySelector('.instancename')?.textContent.replace(/\s+File\s*$/, '').trim() || `Resource ${i + 1}`;
    const resourceUrl = link.href;
    
    try {
      console.log(`📥 Downloading (${i + 1}/${resourceLinks.length}): ${title}`);
      
      // Fetch the view.php URL and let it redirect to the actual PDF
      const response = await fetch(resourceUrl, {
        method: 'GET',
        redirect: 'follow' // Follow redirects to get the final PDF URL
      });
      
      // The final URL after redirect should be the PDF
      const finalUrl = response.url;
      
      if (finalUrl.includes('.pdf') || finalUrl.includes('pluginfile.php')) {
        // Extract filename from the final URL
        let filename = decodeURIComponent(finalUrl.split('/').pop().split('?')[0]);
        
        // If filename is not clear, use the title
        if (!filename || filename.length < 3) {
          filename = `${title}.pdf`;
        }
        
        console.log(`   📄 File: ${filename}`);
        
        // Download the PDF as blob
        const blob = await response.blob();
        
        // Create and trigger download
        const blobUrl = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(blobUrl);
        
        console.log(`   ✅ Downloaded!\n`);
        
        // Small delay between downloads
        await new Promise(resolve => setTimeout(resolve, 800));
      } else {
        console.log(`   ❌ Could not find PDF at: ${finalUrl}\n`);
      }
      
    } catch (error) {
      console.error(`   ❌ Error downloading "${title}":`, error.message, '\n');
    }
  }
  
  console.log('🎉 All downloads completed!');
  console.log('Check your Downloads folder for the PDFs.');
})();
