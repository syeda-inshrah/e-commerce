/**
 * Custom Smooth Marquee Implementation
 * Pure CSS + JS solution with zero stuttering and seamless infinite loop
 * Replaces Finsweet fs-marquee dependency
 */

class SmoothMarquee {
  constructor() {
    this.marquees = [];
    this.initMarquees();
  }

  /**
   * Initialize all marquee instances
   */
  initMarquees() {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.setup());
    } else {
      this.setup();
    }
  }

  setup() {
    const marqueeInstances = document.querySelectorAll('.logos-slider_instance');
    if (marqueeInstances.length === 0) return;

    marqueeInstances.forEach((instance) => {
      this.initializeMarquee(instance);
    });
  }

  /**
   * Initialize a single marquee with seamless duplication
   */
  initializeMarquee(instance) {
    const list = instance.querySelector('.logos-slider_list');
    if (!list) return;

    const originalItems = Array.from(list.querySelectorAll('.logos-slider_item'));
    const itemCount = originalItems.length;

    // Duplicate items exactly once for seamless infinite loop
    if (list.dataset.initialized !== 'true') {
      originalItems.forEach((item) => {
        const clone = item.cloneNode(true);
        // Remove ID to avoid duplicates
        clone.removeAttribute('id');
        // Ensure clone inherits all styles
        clone.className = item.className;
        list.appendChild(clone);
      });
      list.dataset.initialized = 'true';
      list.dataset.originalCount = itemCount;
    }

    // Wait for images and measurements to complete before animation
    this.onImageLoad(list, () => {
      this.applyAnimation(list, itemCount);
    });
  }

  /**
   * Wait for all images to load before animating
   */
  onImageLoad(element, callback) {
    const images = element.querySelectorAll('img');
    if (images.length === 0) {
      requestAnimationFrame(callback);
      return;
    }

    let loaded = 0;
    const total = images.length;

    const checkComplete = () => {
      loaded++;
      if (loaded === total) {
        // Use requestAnimationFrame twice to ensure layout is fully complete
        requestAnimationFrame(() => {
          requestAnimationFrame(callback);
        });
      }
    };

    images.forEach((img) => {
      if (img.complete && img.naturalHeight > 0) {
        checkComplete();
      } else {
        img.addEventListener('load', checkComplete, { once: true });
        img.addEventListener('error', checkComplete, { once: true });
      }
    });

    // Fallback timeout to prevent hanging
    setTimeout(() => {
      if (loaded < total) {
        callback();
      }
    }, 3000);
  }

  /**
   * Apply animation with precise width calculation for seamless loop
   */
  applyAnimation(list, originalItemCount) {
    // Force multiple reflows to ensure browser has calculated all dimensions
    void list.offsetWidth;
    void list.offsetHeight;
    void list.scrollWidth;

    const items = list.querySelectorAll('.logos-slider_item');
    
    // Safety check: ensure items are duplicated
    if (items.length < originalItemCount * 2) {
      console.warn('Items not properly duplicated, skipping animation');
      return;
    }

    // Measure exact width of ONE complete cycle (original items only)
    let cycleWidth = 0;
    let gapTotal = 0;

    for (let i = 0; i < originalItemCount; i++) {
      const item = items[i];
      const style = getComputedStyle(item);
      
      // Get actual margin widths
      const marginRight = parseFloat(style.marginRight) || 0;
      const marginLeft = parseFloat(style.marginLeft) || 0;
      
      // Add item width with margins
      cycleWidth += item.offsetWidth + marginLeft + marginRight;
    }

    // Extract and calculate gap properly
    const listStyle = getComputedStyle(list);
    const columnGapStr = listStyle.columnGap || '2.5rem';
    
    let columnGap = 0;
    if (columnGapStr.includes('rem')) {
      columnGap = parseFloat(columnGapStr) * 16; // 16px per rem
    } else if (columnGapStr.includes('px')) {
      columnGap = parseFloat(columnGapStr);
    }
    
    // Gap appears between items, so for N original items we have N gaps
    gapTotal = columnGap * originalItemCount;
    cycleWidth += gapTotal;

    // Ultra-smooth speed: 150px/s for seamless playback on all devices
    const pixelsPerSecond = 150;
    const duration = cycleWidth / pixelsPerSecond;

    // Set the animation duration as CSS variable
    list.style.setProperty('--marquee-duration', `${duration.toFixed(4)}s`);
    
    // Activate animation
    list.classList.add('marquee-active');

    // Verify animation is running
    const animStyle = getComputedStyle(list);
    if (animStyle.animationPlayState === 'paused') {
      list.style.animationPlayState = 'running';
    }
  }
}

/**
 * Initialize marquee when DOM is ready
 */
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    new SmoothMarquee();
  });
} else {
  new SmoothMarquee();
}
