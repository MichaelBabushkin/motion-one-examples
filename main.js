// Import Motion One functions
import { 
    animate,           // Core animation function
    scroll,           // For scroll-triggered animations
    inView           // For intersection observer animations
} from "motion";

/*
 * SCREEN PINNING CONCEPTS EXPLAINED:
 * 
 * Screen pinning creates immersive experiences where elements stay fixed
 * while content scrolls behind them. This is perfect for:
 * - Storytelling websites
 * - Product showcases  
 * - Portfolio presentations
 * - Data visualizations
 * 
 * Key Motion One functions for pinning:
 * 1. scroll() - Creates scroll-triggered animations
 * 2. Progress mapping - Maps scroll distance to animation progress
 * 3. Element targeting - Can target any element or property
 * 4. Offset controls - Fine-tune when animations start/end
 */

console.log("🚀 Motion One Screen Pinning Demo Loaded!");

document.addEventListener('DOMContentLoaded', () => {
    setupScreenPinning();
    setupTypewriter();
});

function setupScreenPinning() {
    console.log("🎯 Setting up Screen Pinning Demos...");
    
    // PINNING DEMO 1: Tabbed Interface with Scroll Control
    setupTabbedPinning();
    
    // PINNING DEMO 2: Image Reveal
    setupImageReveal();
    
    // PINNING DEMO 3: Text Animation Sequence
    setupTextAnimation();
    
    console.log("✅ All pinning demos initialized!");
}

// =================================================================
// DEMO 1: Scroll-Controlled Tabbed Interface
// =================================================================
function setupTabbedPinning() {
    console.log("🎯 Setting up tabbed pinning interface...");
    
    const progressBar = document.getElementById('scrollProgressBar');
    const progressText = document.getElementById('scrollProgressText');
    const tabNavItems = document.querySelectorAll('.tab-nav-item');
    const tabContents = document.querySelectorAll('.tab-content');
    const tabIndicator = document.getElementById('tabIndicator');
    
    if (!progressBar || !progressText || !tabNavItems.length || !tabContents.length) {
        console.error("❌ Required elements not found for tabbed pinning");
        return;
    }
    
    let currentTab = 0;
    // Track indicator animation to avoid double-runs
    let indicatorAnim = null;
    let indicatorTargetX = 0;

    // Function to switch tabs with animation
    function switchToTab(tabIndex) {
        if (tabIndex === currentTab || tabIndex < 0 || tabIndex >= tabContents.length) return;
        
        console.log(`🔄 Switching to tab ${tabIndex + 1}`);
        
        // Update navigation active state
        tabNavItems.forEach((item, index) => {
            item.classList.toggle('active', index === tabIndex);
        });
        
        // Ensure no leftover inline styles and only one active content
        tabContents.forEach((el) => {
            el.classList.remove('active');
            el.style.removeProperty('opacity');
            el.style.removeProperty('transform');
        });
        
        // Show new content (CSS handles the transition)
        const newContent = document.getElementById(`tab-${tabIndex}`);
        if (newContent) {
            newContent.classList.add('active');
        }
        
        // Move tab indicator (desktop only)
        if (window.innerWidth > 768 && tabIndicator) {
            const indicatorPosition = tabIndex * 150; // 120px width + 30px gap
            if (Math.round(indicatorTargetX) !== Math.round(indicatorPosition)) {
                indicatorTargetX = indicatorPosition;
                // cancel any in-flight animation
                if (indicatorAnim?.cancel) {
                    indicatorAnim.cancel();
                } else if (indicatorAnim?.stop) {
                    indicatorAnim.stop();
                }
                indicatorAnim = animate(
                    tabIndicator,
                    { transform: `translateX(${indicatorTargetX}px)` },
                    { duration: 0.35, easing: 'ease-out' }
                );
            }
        }
        
        currentTab = tabIndex;
        
        const tabTitle = tabNavItems[tabIndex]?.querySelector('.tab-title')?.textContent || `Tab ${tabIndex + 1}`;
        console.log(`✅ Switched to: ${tabTitle}`);
    }
    
    // Set up scroll-triggered tab switching
    scroll(
        (v) => {
            // Support both API shapes:
            // 1) v is a number (progress)
            // 2) v is an info object with y.progress
            let progress = 0;
            if (typeof v === 'number') {
                progress = v;
            } else if (v && typeof v.y?.progress === 'number') {
                progress = v.y.progress;
            } else if (v && typeof v.progress === 'number') {
                progress = v.progress;
            }

            // Update progress bar
            if (progressBar) {
                progressBar.style.width = `${progress * 100}%`;
                const hue = 45 + (progress * 200);
                progressBar.style.background = `hsl(${hue}, 70%, 60%)`;
            }

            if (progressText) {
                const percentage = Math.round(progress * 100);
                progressText.textContent = `${percentage}% - Tab ${currentTab + 1}/3`;
            }

            let targetTab;
            if (progress < 0.33) targetTab = 0;
            else if (progress < 0.66) targetTab = 1;
            else targetTab = 2;

            switchToTab(targetTab);

            const pct = Math.round(progress * 100);
            if (pct % 10 === 0) console.log(`📊 Scroll progress: ${pct}%, Active tab: ${currentTab + 1}`);
        },
        {
            // Track the scroll of the spacer (400vh), which equals the sticky lifespan
            target: document.querySelector('#pinDemo1 .pin-spacer'),
            offset: ["start start", "end start"]
        }
    );
    
    // Add click handlers for manual tab navigation
    tabNavItems.forEach((item, index) => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            switchToTab(index);
            
            const tabTitle = item.querySelector('.tab-title')?.textContent || `Tab ${index + 1}`;
            console.log(`👆 Manual tab click: ${tabTitle}`);
        });
        
        // Add hover effects
        item.addEventListener('mouseenter', () => {
            if (index !== currentTab) {
                animate(item, 
                    { scale: 1.05, y: -2 }, 
                    { duration: 0.2, easing: "ease-out" }
                );
            }
        });
        
        item.addEventListener('mouseleave', () => {
            if (index !== currentTab) {
                animate(item, 
                    { scale: 1, y: 0 }, 
                    { duration: 0.2, easing: "ease-out" }
                );
            }
        });
    });
    
    // Initialize first tab
    switchToTab(0);
    
    console.log("✅ Tabbed pinning setup complete!");
    console.log("📖 Scroll through the pinned section to see tabs switch automatically");
    console.log("👆 Or click on tabs for manual navigation");
}

// =================================================================
// DEMO 2: Image Reveal Animation
// =================================================================
function setupImageReveal() {
    console.log("🖼️ Setting up image reveal pinning...");
    
    const imageOverlay = document.getElementById('imageOverlay');
    const revealContent = document.querySelector('#pinDemo2 .reveal-content');
    
    if (!imageOverlay || !revealContent) {
        console.error("❌ Required elements not found for image reveal");
        return;
    }
    
    // Animate the overlay to reveal the image
    scroll(
        animate(imageOverlay, {
            scaleX: [1, 0], // Scale horizontally from full to none
            transformOrigin: "right" // Scale from right edge
        }),
        {
            target: document.getElementById('pinDemo2'),
            offset: ["start center", "end center"]
        }
    );
    
    // Animate the content
    scroll(
        animate(revealContent, {
            opacity: [0, 1],
            scale: [0.8, 1],
            y: [30, 0]
        }),
        {
            target: document.getElementById('pinDemo2'),
            offset: ["start center", "center center"]
        }
    );
    
    console.log("✅ Image reveal setup complete!");
}

// =================================================================
// DEMO 3: Staggered Text Animation
// =================================================================
function setupTextAnimation() {
    console.log("✍️ Setting up text animation pinning...");
    
    const textLines = [
        document.getElementById('textLine1'),
        document.getElementById('textLine2'),
        document.getElementById('textLine3'),
        document.getElementById('textLine4')
    ].filter(Boolean); // Remove null elements
    
    if (textLines.length === 0) {
        console.error("❌ No text lines found for animation");
        return;
    }
    
    // Animate each line with staggered timing
    textLines.forEach((line, index) => {
        const startPercent = index * 20; // 0%, 20%, 40%, 60%
        const endPercent = (index + 1) * 20 + 20; // 40%, 60%, 80%, 100%
        
        scroll(
            animate(line, {
                opacity: [0, 1],
                y: [50, 0],
                scale: [0.8, 1]
            }),
            {
                target: document.getElementById('pinDemo3'),
                offset: [`${startPercent}% center`, `${endPercent}% center`]
            }
        );
        
        console.log(`📝 Text line ${index + 1} will animate from ${startPercent}% to ${endPercent}%`);
    });
    
    console.log("✅ Text animation setup complete!");
}

// =================================================================
// TYPEWRITER ANIMATION (Intro)
// =================================================================
function setupTypewriter() {
    const el = document.getElementById('twText');
    const caret = document.querySelector('.tw-caret');
    if (!el || !caret) return;

    // Script for typing, partial deleting, and retyping
    const phrases = [
        { base: 'Motion One makes animations ', insert: 'smooth', replaceWith: 'performant' },
        { base: 'Motion One makes animations ', insert: 'fun', replaceWith: 'simple' }
    ];

    let phraseIndex = 0;

    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

    async function type(text, speed = 60) {
        for (let i = 1; i <= text.length; i++) {
            el.textContent = text.slice(0, i);
            await sleep(speed);
        }
    }

    async function backspace(chars, speed = 50) {
        for (let i = 0; i < chars; i++) {
            el.textContent = el.textContent.slice(0, -1);
            await sleep(speed);
        }
    }

    async function run() {
        while (true) {
            const { base, insert, replaceWith } = phrases[phraseIndex % phrases.length];

            // Reset to base
            el.textContent = '';
            await type(insert, 60); // type first word
            await sleep(500);

            // Partial delete a few chars and change the word
            await backspace(Math.ceil(insert.length * 0.6), 40);
            await type(replaceWith, 60);
            await sleep(1200);

            // Clear for next phrase
            await backspace(replaceWith.length, 40);
            phraseIndex++;
            await sleep(300);
        }
    }

    run();
}

// =================================================================
// UTILITY FUNCTIONS & DEBUGGING
// =================================================================

// Function to check if all required elements exist
function validateElements() {
    const requiredElements = [
        'pinDemo1', 'scrollProgressBar', 'scrollProgressText', 'tabIndicator',
        'pinDemo2', 'imageOverlay', 
        'pinDemo3', 'textLine1', 'textLine2', 'textLine3', 'textLine4'
    ];
    
    const missing = requiredElements.filter(id => !document.getElementById(id));
    
    if (missing.length > 0) {
        console.warn("⚠️ Missing elements:", missing);
        return false;
    }
    
    console.log("✅ All required elements found");
    return true;
}

// Enhanced logging for development
console.log("🔧 Motion One Screen Pinning Debug Info:");
console.log("📋 Key concepts:");
console.log("   • scroll() creates scroll-triggered animations");
console.log("   • target: specifies which element to track for scroll");
console.log("   • offset: defines when animation starts/ends");
console.log("   • Progress ranges: 0-33% = Tab 1, 33-66% = Tab 2, 66-100% = Tab 3");
console.log("");
console.log("🎯 Expected behavior:");
console.log("   • Scroll through pinned sections to see animations");
console.log("   • Tabs should switch automatically based on scroll progress");
console.log("   • Click tabs for manual navigation");
console.log("   • Check browser console for debug information");

// Validate elements on load
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        validateElements();
    }, 100);
});
