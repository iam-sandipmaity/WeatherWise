// Share functionality
function shareArticle(platform) {
  const url = window.location.href;
  const title = document.querySelector('.post-title').textContent;
  
  let shareUrl = '';
  
  switch(platform) {
    case 'twitter':
      shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`;
      break;
    case 'facebook':
      shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
      break;
    case 'linkedin':
      shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
      break;
  }
  
  if (shareUrl) {
    window.open(shareUrl, '_blank', 'width=600,height=400');
  }
}

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  });
});

// Reading progress indicator (optional enhancement)
window.addEventListener('scroll', () => {
  const article = document.querySelector('.post-content');
  if (!article) return;
  
  const articleHeight = article.offsetHeight;
  const articleTop = article.offsetTop;
  const scrolled = window.pageYOffset;
  const progress = ((scrolled - articleTop) / articleHeight) * 100;
  
  // You can add a progress bar element and update it here
  // For now, this is a placeholder for future enhancement
});

// Print article functionality
function printArticle() {
  window.print();
}

// Add print button if needed
document.addEventListener('DOMContentLoaded', () => {
  console.log('Blog post loaded successfully');
});
