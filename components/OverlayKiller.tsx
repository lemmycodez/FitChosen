import { useEffect } from 'react';

const OverlayKiller = () => {
  useEffect(() => {
    // Function to remove ALL possible overlays
    const removeAllOverlays = () => {
      console.log('🔫 Killing all overlays...');
      
      // 1. Reset body styles
      document.body.style.overflow = 'auto';
      document.body.style.position = 'static';
      document.body.style.pointerEvents = 'auto';
      document.body.style.height = 'auto';
      
      // 2. Find and remove ANY element that might be an overlay
      const allElements = document.querySelectorAll('*');
      
      allElements.forEach(el => {
        if (el instanceof HTMLElement) {
          const computedStyle = window.getComputedStyle(el);
          
          // Check if element is likely an overlay
          const isOverlay = 
            computedStyle.position === 'fixed' ||
            el.classList.contains('modal') ||
            el.classList.contains('overlay') ||
            el.classList.contains('backdrop') ||
            el.id.includes('modal') ||
            el.id.includes('overlay') ||
            (computedStyle.zIndex !== 'auto' && parseInt(computedStyle.zIndex) > 1000);
          
          if (isOverlay) {
            // Nuke all possible overlay styles
            el.style.display = 'none';
            el.style.visibility = 'hidden';
            el.style.opacity = '0';
            el.style.pointerEvents = 'none';
            el.style.zIndex = '-1';
            
            // Remove the element completely if it's a dedicated overlay
            if (
              el.classList.contains('fixed') || 
              el.getAttribute('role') === 'presentation' ||
              el.id.includes('modal')
            ) {
              el.remove();
            }
          }
        }
      });
      
      // 3. Force enable all inputs and buttons
      document.querySelectorAll('button, input, a').forEach(el => {
        if (el instanceof HTMLElement) {
          el.style.pointerEvents = 'auto';
          if ('disabled' in el) (el as any).disabled = false;
        }
      });
    };

    // Run immediately and after delays
    removeAllOverlays();
    setTimeout(removeAllOverlays, 100);
    setTimeout(removeAllOverlays, 500);
    
    // Keyboard shortcut: Alt + K to manually kill overlays
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.key === 'k') {
        e.preventDefault();
        removeAllOverlays();
        alert('🧹 Overlays cleared!');
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return null;
};

export default OverlayKiller;