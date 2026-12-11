document.addEventListener('DOMContentLoaded', function () {
    // Mobile Menu Toggle
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');

    if (mobileMenuBtn && mobileMenu) {
        mobileMenuBtn.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
        });
    }

    // Smooth Scroll & Close Mobile Menu
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (targetId && targetId.length > 1) {
                const targetEl = document.querySelector(targetId);
                if (targetEl) {
                    e.preventDefault();
                    targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    if (mobileMenu) mobileMenu.classList.add('hidden');
                }
            }
        });
    });

    // Subtle Navbar Shadow on Scroll
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if (!navbar) return;
        if (window.scrollY > 24) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // Clean Scroll Reveal
    const revealSections = document.querySelectorAll('.reveal-section');
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

    revealSections.forEach(sec => revealObserver.observe(sec));


    // Certifications & Honors Single-Row Auto-Sliding Carousel & Filter
    const certTrack = document.getElementById('cert-slider-track');
    const certPrevBtn = document.getElementById('cert-prev-btn');
    const certNextBtn = document.getElementById('cert-next-btn');
    const certDotsContainer = document.getElementById('cert-dots');
    const certIndicator = document.getElementById('cert-slide-indicator');
    const certFilterBtns = document.querySelectorAll('.cert-filter-btn');

    if (certTrack && certPrevBtn && certNextBtn && certDotsContainer) {
        let currentCertPage = 0;
        let autoSlideTimer = null;
        const AUTO_SLIDE_INTERVAL = 3500; // Auto-slide setiap 3.5 detik

        function getVisibleCertSlides() {
            return Array.from(certTrack.querySelectorAll('.cert-slide-card')).filter(
                card => !card.classList.contains('hidden')
            );
        }

        function getSlidesPerView() {
            if (window.innerWidth >= 1024) return 3;
            if (window.innerWidth >= 768) return 2;
            return 1;
        }

        function getTotalPages() {
            const visibleCount = getVisibleCertSlides().length;
            const perView = getSlidesPerView();
            return Math.max(1, Math.ceil(visibleCount / perView));
        }

        function goToCertPage(pageIndex, wrap = false) {
            const totalPages = getTotalPages();
            if (wrap) {
                currentCertPage = ((pageIndex % totalPages) + totalPages) % totalPages;
            } else {
                currentCertPage = Math.max(0, Math.min(pageIndex, totalPages - 1));
            }

            const visibleSlides = getVisibleCertSlides();
            const perView = getSlidesPerView();
            const targetSlide = visibleSlides[currentCertPage * perView];

            if (targetSlide) {
                certTrack.scrollTo({
                    left: targetSlide.offsetLeft - certTrack.offsetLeft,
                    behavior: 'smooth'
                });
            }
            updateCertControls();
        }

        function updateCertControls() {
            const totalPages = getTotalPages();
            if (currentCertPage >= totalPages) {
                currentCertPage = totalPages - 1;
            }

            // Tetap aktif saat totalPages > 1 agar bisa looping mulus
            certPrevBtn.disabled = totalPages <= 1;
            certNextBtn.disabled = totalPages <= 1;

            if (certIndicator) {
                certIndicator.textContent = `Slide ${currentCertPage + 1} of ${totalPages}`;
            }

            certDotsContainer.innerHTML = '';
            for (let i = 0; i < totalPages; i++) {
                const dot = document.createElement('button');
                dot.type = 'button';
                dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
                dot.className = i === currentCertPage
                    ? 'h-2 w-7 rounded-full bg-tealbrand transition-all duration-300'
                    : 'h-2 w-2 rounded-full bg-white hover:bg-tealbrand/40 transition-all duration-300';
                dot.addEventListener('click', () => {
                    goToCertPage(i);
                    restartAutoSlide();
                });
                certDotsContainer.appendChild(dot);
            }
        }

        function startAutoSlide() {
            stopAutoSlide();
            if (getTotalPages() <= 1) return;
            autoSlideTimer = setInterval(() => {
                goToCertPage(currentCertPage + 1, true);
            }, AUTO_SLIDE_INTERVAL);
        }

        function stopAutoSlide() {
            if (autoSlideTimer) {
                clearInterval(autoSlideTimer);
                autoSlideTimer = null;
            }
        }

        function restartAutoSlide() {
            stopAutoSlide();
            startAutoSlide();
        }

        certPrevBtn.addEventListener('click', () => {
            goToCertPage(currentCertPage - 1, true);
            restartAutoSlide();
        });

        certNextBtn.addEventListener('click', () => {
            goToCertPage(currentCertPage + 1, true);
            restartAutoSlide();
        });

        // Jeda auto-slide saat kursor diarahkan ke area kartu/tombol
        const certSection = document.getElementById('certifications');
        if (certSection) {
            certSection.addEventListener('mouseenter', stopAutoSlide);
            certSection.addEventListener('mouseleave', startAutoSlide);
        }

        // Jeda auto-slide saat tab browser tidak aktif
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                stopAutoSlide();
            } else {
                startAutoSlide();
            }
        });

        // Sinkronisasi indikator jika pengguna swipe manual di layar sentuh
        let scrollTimeout;
        certTrack.addEventListener('scroll', () => {
            clearTimeout(scrollTimeout);
            scrollTimeout = setTimeout(() => {
                const visibleSlides = getVisibleCertSlides();
                const perView = getSlidesPerView();
                const totalPages = getTotalPages();
                const scrollLeft = certTrack.scrollLeft;

                let closestPage = 0;
                let minDiff = Infinity;
                for (let p = 0; p < totalPages; p++) {
                    const slide = visibleSlides[p * perView];
                    if (slide) {
                        const slidePos = slide.offsetLeft - certTrack.offsetLeft;
                        const diff = Math.abs(scrollLeft - slidePos);
                        if (diff < minDiff) {
                            minDiff = diff;
                            closestPage = p;
                        }
                    }
                }
                if (closestPage !== currentCertPage) {
                    currentCertPage = closestPage;
                    updateCertControls();
                }
            }, 90);
        });

        // Filter kategori All / Certifications / Honors
        certFilterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                certFilterBtns.forEach(b => {
                    b.classList.remove('bg-tealbrand', 'text-white');
                    b.classList.add('text-zinc-600');
                });
                btn.classList.add('bg-tealbrand', 'text-white');
                btn.classList.remove('text-zinc-600');

                const filter = btn.getAttribute('data-cert-filter');
                certTrack.querySelectorAll('.cert-slide-card').forEach(card => {
                    const type = card.getAttribute('data-cert-type');
                    if (filter === 'all' || type === filter) {
                        card.classList.remove('hidden');
                    } else {
                        card.classList.add('hidden');
                    }
                });

                currentCertPage = 0;
                certTrack.scrollTo({ left: 0, behavior: 'smooth' });
                updateCertControls();
                restartAutoSlide();
            });
        });

        window.addEventListener('resize', () => {
            updateCertControls();
            goToCertPage(currentCertPage, false);
        });

        updateCertControls();
        startAutoSlide();
    }

    // Project Category Filtering
    const filterButtons = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filter = btn.getAttribute('data-filter');
            projectCards.forEach(card => {
                const category = card.getAttribute('data-category');
                if (filter === 'all' || category === filter) {
                    card.classList.remove('hidden');
                } else {
                    card.classList.add('hidden');
                }
            });
        });
    });

    // Contact Form Submission (Preserved Google Apps Script endpoint)
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const submitBtn = document.getElementById('submit-btn');
            const submitText = document.getElementById('submit-text');
            const submitLoader = document.getElementById('submit-loader');

            submitBtn.disabled = true;
            submitText.textContent = 'Sending...';
            submitLoader.classList.remove('hidden');

            const formData = new FormData(this);
            const data = {
                name: formData.get('name'),
                email: formData.get('email'),
                subject: formData.get('subject'),
                message: formData.get('message'),
                timestamp: new Date().toISOString()
            };

            const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwvzdccT2OdgD9HPQc3M3FVz3jTvJEJJFzPlLDvehieqgS9p9uVoPI6yJB3C9pQsDuP/exec';

            fetch(GOOGLE_SCRIPT_URL, {
                method: 'POST',
                mode: 'no-cors',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            })
            .then(() => {
                submitBtn.disabled = false;
                submitText.textContent = 'Send Message';
                submitLoader.classList.add('hidden');
                showNotification('Message sent successfully. Thank you for reaching out!', 'success');
                this.reset();
            })
            .catch(() => {
                submitBtn.disabled = false;
                submitText.textContent = 'Send Message';
                submitLoader.classList.add('hidden');
                showNotification('Failed to send message. Please try again or reach out directly via email.', 'error');
            });
        });
    }

    // Modal & Lightbox Logic
    const modal = document.getElementById('project-modal');
    const lightboxModal = document.getElementById('image-lightbox');
    const closeModalBtn = document.getElementById('close-modal');
    const closeProjectModalBtn = document.getElementById('close-project-modal');
    const closeLightboxBtn = document.getElementById('close-lightbox');

    document.querySelectorAll('.view-project-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            openProjectModal(btn.getAttribute('data-project'));
        });
    });

    document.querySelectorAll('.view-project-area').forEach(area => {
        area.addEventListener('click', (e) => {
            if (!e.target.closest('button') && !e.target.closest('a')) {
                openProjectModal(area.getAttribute('data-project'));
            }
        });
    });

    if (closeModalBtn) closeModalBtn.addEventListener('click', closeProjectModal);
    if (closeProjectModalBtn) closeProjectModalBtn.addEventListener('click', closeProjectModal);
    if (closeLightboxBtn) closeLightboxBtn.addEventListener('click', closeLightbox);

    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeProjectModal();
        });
    }

    if (lightboxModal) {
        lightboxModal.addEventListener('click', (e) => {
            if (e.target === lightboxModal) closeLightbox();
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (lightboxModal && !lightboxModal.classList.contains('hidden')) {
                closeLightbox();
            } else if (modal && !modal.classList.contains('hidden')) {
                closeProjectModal();
            }
        }
    });
});

// Clean Notification Toast
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = 'fixed bottom-6 right-6 px-5 py-3.5 rounded-xl shadow-lg z-50 text-sm font-medium flex items-center gap-2.5 transform translate-y-4 opacity-0 transition-all duration-300';

    if (type === 'success') {
        notification.classList.add('bg-zinc-900', 'text-white', 'border', 'border-zinc-700');
    } else if (type === 'error') {
        notification.classList.add('bg-red-600', 'text-white');
    } else {
        notification.classList.add('bg-tealbrand', 'text-white');
    }

    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle text-emerald-400' : type === 'error' ? 'circle-exclamation' : 'info-circle'}"></i>
        <span>${message}</span>
    `;

    document.body.appendChild(notification);
    requestAnimationFrame(() => {
        notification.classList.remove('translate-y-4', 'opacity-0');
    });

    setTimeout(() => {
        notification.classList.add('translate-y-4', 'opacity-0');
        setTimeout(() => notification.remove(), 300);
    }, 3500);
}

// Complete Project Database (9 Older Projects + 6 Newer Projects)
const projectsData = {
    project10: {
        category: "Network & Security • Jun 2026",
        title: "Palm Oil Mill Enterprise Network Infrastructure & Security Design",
        repoUrl: "",
        description: [
            "End-to-end enterprise network architecture design and simulation for a Palm Oil Mill separating Loading Ramp, Sterilizer, Digester, Threshing, Pressing, Clarification, Kernel Station, Boiler, Power House, WTP, and the Control Room (SCADA, Master Database, and TACACS+ server).",
            "Perimeter security and routing implementation encompassing BGP (AS 65000), Extended ACLs (FIREWALL_OUTSIDE_IN), Cisco IOS Intrusion Prevention System (IPS), encrypted SSH remote management, and Easy VPN (IPsec ISAKMP + ESP) for secure remote access."
        ],
        images: [
            "assets/Projects/PalmOil_Topologi.png",
            "assets/Projects/PalmOil_BGP.png",
            "assets/Projects/PalmOil_Firewall_ACL.png",
            "assets/Projects/PalmOil_VPN_Policy.png",
            "assets/Projects/PalmOil_VPN_Client.png",
            "assets/Projects/PalmOil_SSH_CLI.png",
            "assets/Projects/PalmOil_IPS_Alert.png"
        ],
        techStack: ["Cisco Packet Tracer", "VLAN & Subnetting", "BGP (AS 65000)", "Cisco IOS IPS", "Extended Firewall ACL", "Easy VPN (IPsec)", "TACACS+ & SSH"],
        features: [
            "Multi-area industrial topology isolating production, utility, and Control Room SCADA/TACACS+ segments",
            "BGP (AS 65000) dynamic routing with structured subnet allocation and dedicated VPN IP pools",
            "Perimeter Extended ACL policy (FIREWALL_OUTSIDE_IN) restricting SSH access exclusively to authorized VPN subnets",
            "Encrypted Easy VPN tunnels (AES + SHA-HMAC) and real-time intrusion detection powered by Cisco IOS IPS"
        ]
    },
    project17: {
        category: "Software Engineering • Dec 2026",
        title: "Dungeon & Arena Tactical Engine",
        repoUrl: "",
        description: [
            "Modular turn-based tactical combat simulation engine built using Java Object-Oriented Programming (OOP) and managed with Apache Maven.",
            "Implements clean domain architecture covering turn management (battle phase state machine), elemental damage calculation, state-history action undo mechanics, status effects (poison & immunity), dynamic skill rule loading via Java Reflection, and loot inventory sorting."
        ],
        images: [
            "assets/Projects/Dungeon_01_CLI_Demo.png",
            "assets/Projects/Dungeon_02_JUnit_Tests.png"
        ],
        techStack: ["Java (OOP)", "JUnit 5", "Apache Maven", "Java Reflection", "Design Patterns"],
        features: [
            "Complete battle-phase state machine (Player Turn, Action Execution, Enemy Turn, End Turn) with structured combat logs",
            "Action undo mechanics restoring HP and combatant states to the previous turn snapshot",
            "Dynamic skill loading via Java Reflection alongside mana, cooldown, and status immunity validation",
            "Fully verified with 52 JUnit 5 unit tests across 8 test suites (0 failures, 0 errors)"
        ]
    },
    project11: {
        category: "Full-Stack Web • Apr 2026",
        title: "Online Sales Consulting (OSC) Appointment Management System",
        repoUrl: "",
        description: [
            "Sales consultation appointment scheduling management prototype developed during an internship at PT DES Teknologi Informasi (DESNET) using Laravel, Filament PHP (TALL Stack), and MySQL.",
            "Automates meeting scheduling workflows, scheduled D-1 email reminder notifications via Artisan commands, automated Minutes of Meeting (MOM) PDF generation with action items, and Eloquent ORM-backed backlog tracking."
        ],
        images: [
            "assets/Projects/OSC_01_Dashboard.png",
            "assets/Projects/OSC_02_Schedules.png",
            "assets/Projects/OSC_03_Create_Schedule_1.png",
            "assets/Projects/OSC_07_OSC_Results.png",
            "assets/Projects/OSC_09_MOM_PDF_1.png",
            "assets/Projects/OSC_11_Backlogs.png",
            "assets/Projects/OSC_19_Login_reCAPTCHA.png",
            "assets/Projects/OSC_24_Email_Reminder.png"
        ],
        techStack: ["Laravel", "Filament PHP", "TALL Stack", "MySQL", "Eloquent ORM", "Google reCAPTCHA v3", "RBAC"],
        features: [
            "Interactive analytics dashboard displaying total feedback, average ratings, task status percentages, and rating distributions",
            "Dynamic appointment scheduling with multi-parameter filters and automated D-1 email reminder Artisan commands",
            "Automated post-meeting Minutes of Meeting (MOM) PDF generator with backlog tracking and PIC assignment",
            "Layered security featuring Role-Based Access Control (Admin, Support, Employee), email password reset, and Google reCAPTCHA v3"
        ]
    },
    project12: {
        category: "Full-Stack Platform • Dec 2025",
        title: "Trinode Solutions — Digital Agency Platform",
        repoUrl: "",
        description: [
            "Full-stack web platform for digital solutions agency Trinode Solutions (trinodesolutions.my.id) built with Next.js 14 App Router and TypeScript for fast page loads and SEO optimization via Server-Side Rendering (SSR).",
            "Showcases company profile, collaboration philosophy, digital service catalog, template showcase, service pricing packages, and a project consultation form backed by Supabase (PostgreSQL) and Vercel CI/CD."
        ],
        images: [
            "assets/Projects/Trinode_01_Hero.png",
            "assets/Projects/Trinode_02_About_Filosofi.png",
            "assets/Projects/Trinode_03_Values.png",
            "assets/Projects/Trinode_04_Services_1.png",
            "assets/Projects/Trinode_05_Services_2.png",
            "assets/Projects/Trinode_06_Showcase.png",
            "assets/Projects/Trinode_07_Pricing.png",
            "assets/Projects/Trinode_08_Contact.png"
        ],
        techStack: ["Next.js 14", "TypeScript", "Tailwind CSS", "Supabase (PostgreSQL)", "Vercel CI/CD"],
        features: [
            "Next.js App Router architecture with Server-Side Rendering (SSR) for optimal performance and SEO",
            "Interactive portfolio showcase, transparent service pricing matrix, and agency philosophy sections",
            "Cloud PostgreSQL database integration via Supabase for managing client consultation inquiries",
            "Continuous automated builds and deployments through Vercel CI/CD pipelines"
        ]
    },
    project18: {
        category: "Android Mobile App • Dec 2025",
        title: "CatatIn — Personal Productivity & Finance App",
        repoUrl: "",
        description: [
            "Android-based personal productivity application designed to unify daily note-taking, To-Do lists & scheduled agendas, and personal cash-flow tracking in a single cohesive interface.",
            "Built with fast, offline-first local SQLite storage featuring a monthly balance summary on the Home screen."
        ],
        images: [
            "assets/Projects/CatatIn_01_Splash.jpeg",
            "assets/Projects/CatatIn_02_Beranda.jpeg",
            "assets/Projects/CatatIn_03_Catatan.jpeg",
            "assets/Projects/CatatIn_04_ToDoList.jpeg",
            "assets/Projects/CatatIn_05_Keuangan.jpeg"
        ],
        techStack: ["Android SDK", "Java", "SQLite", "Material UI", "Offline-First Storage"],
        features: [
            "Unified home dashboard with income, expense, and monthly balance summaries plus active note previews",
            "Comprehensive Notes module featuring instant search, note pinning, and category filtering",
            "Scheduled To-Do List & Agenda management with due dates and deadline reminders",
            "Daily finance tracker separating income and expense transactions in a structured ledger"
        ]
    },
    project13: {
        category: "Web Application • Dec 2025",
        title: "Toko Kita — E-Commerce Management System",
        repoUrl: "",
        description: [
            "Model-View-Controller (MVC) online store management web application developed using Laravel, PHP, and MySQL.",
            "Engineered for efficient product catalog management with user authentication, product image uploads, and server-side data validation."
        ],
        images: [
            "assets/Projects/TokoKita_01_Products.png",
            "assets/Projects/TokoKita_02_Add_Product.png",
            "assets/Projects/TokoKita_03_Edit_Product.png",
            "assets/Projects/TokoKita_04_Dashboard.png",
            "assets/Projects/TokoKita_05_Login.png"
        ],
        techStack: ["Laravel", "PHP", "MySQL", "Eloquent ORM", "MVC Architecture"],
        features: [
            "Secure user authentication with session management and a protected admin dashboard",
            "Full Eloquent ORM CRUD operations for product catalog management including image uploads",
            "Server-side input validation ensuring data consistency across pricing, descriptions, and product assets"
        ]
    },
    project15: {
        category: "Front-End SPA • Dec 2025",
        title: "Game Store Platform — Web Front-End",
        repoUrl: "",
        description: [
            "Single Page Application (SPA) for an interactive game store catalog built with React.js and JavaScript (ES6+).",
            "Implements Component-Based Architecture featuring an interactive hero carousel, discounted game promotions, wishlist management, and a shopping bag (My Bag)."
        ],
        images: [
            "assets/Projects/GameStore_01_Hero_Carousel.png",
            "assets/Projects/GameStore_02_Promotions.png"
        ],
        techStack: ["React.js", "JavaScript (ES6+)", "CSS", "Single Page Application", "Responsive Design"],
        features: [
            "Interactive Single Page Application (SPA) game store catalog with an automated hero slider",
            "Component-Based Architecture for promotional game cards, star ratings, wishlists, and shopping bags",
            "Reactive application state management across category navigation, user library, and shopping bag"
        ]
    },
    project16: {
        category: "UI Implementation • Dec 2025",
        title: "Fashion E-Commerce Landing Page",
        repoUrl: "",
        description: [
            "Modern fashion e-commerce user interface (TokoFashion) designed and built with Tailwind CSS using a utility-first and mobile-first approach.",
            "Supports adaptive Light Mode and Dark Mode themes and is tested across desktop, tablet, and smartphone viewports."
        ],
        images: [
            "assets/Projects/Fashion_01_Desktop_Light.png",
            "assets/Projects/Fashion_02_Desktop_Dark.png",
            "assets/Projects/Fashion_03_Tablet_Light.jpeg",
            "assets/Projects/Fashion_04_Tablet_Dark.jpeg",
            "assets/Projects/Fashion_05_Mobile_Light.jpeg",
            "assets/Projects/Fashion_06_Mobile_Dark.jpeg"
        ],
        techStack: ["Tailwind CSS", "HTML", "Mobile-First Design", "Dark Mode", "Grid Layout"],
        features: [
            "Modern fashion storefront interface crafted with utility-first Tailwind CSS",
            "Full Light Mode and Dark Mode theme support with balanced visual contrast",
            "Comprehensive responsiveness verified across Desktop, Tablet, and Mobile viewports"
        ]
    },
    project1: {
        category: "Serverless Web App • Jul 2025",
        title: "Website Form Laporan Anomali",
        repoUrl: "",
        description: [
            "This Anomaly Report Web Application is built using Google Apps Script as a serverless backend and Google Sheets as the primary storage, with a clean frontend based on HTML, CSS, and Vanilla JavaScript. Its main goal is to simplify operational anomaly reporting (morning & afternoon shifts), ensure data format consistency, and provide a recap ready for analysis.",
            "Frontend: Structured HTML, minimal CSS for readability, and JavaScript handling validation, field toggles, and asynchronous google.script.run communication.",
            "Backend & Storage: Google Apps Script performs field-to-header mapping, server-side validation, automatic sheet creation, timestamp logging, and PropertiesService configuration management."
        ],
        images: [
            "assets/Projects/Form_Laporan_Anomali.png",
            "assets/Projects/Form_Laporan_Anomali_Opsi.png",
            "assets/Projects/Form_Laporan_Anomali_Mobile.png",
            "assets/Projects/Form_Laporan_Anomali_Mobile_Opsi.png"
        ],
        techStack: ["Google Apps Script", "JavaScript (Vanilla)", "HTML5", "CSS3", "Google Sheets API"],
        features: [
            "Dynamic Morning / Evening Form — Fields adapt based on selected operational shift to reduce input errors",
            "Client & Server Validation — Required fields validated in browser and re-checked on server before saving",
            "Asynchronous Submission — Sends data via google.script.run with instant feedback without page reload",
            "Automatic Spreadsheet Recap & Timestamp — Appends structured rows with server-side timestamps for immediate analysis"
        ]
    },
    project2: {
        category: "Web Archive • 2025",
        title: "Portfolio Website (Cyber Theme v1)",
        repoUrl: "",
        description: [
            "First full iteration of my personal portfolio website built with semantic HTML5, Tailwind CSS, and Vanilla JavaScript to present projects, skills, and contact details in a responsive single-page layout.",
            "Features scroll-triggered reveal animations, interactive project detail modals with media lightboxes, and a serverless contact form connected to Google Sheets."
        ],
        images: [
            "assets/Projects/Website_Portofolio.png",
            "assets/Projects/Website_Portofolio_Mobile.png"
        ],
        techStack: ["HTML5", "CSS3", "Tailwind CSS", "Vanilla JavaScript", "Font Awesome", "GitHub Pages"],
        features: [
            "Responsive layout optimized for mobile, tablet, and desktop viewports",
            "Interactive project cards with multi-image modal gallery and lightbox viewer",
            "Client-side validated contact form integrated with Google Apps Script"
        ]
    },
    project3: {
        category: "Numerical Web App • Aug 2025",
        title: "Matrix Calculator — Static Web App",
        repoUrl: "",
        description: [
            "A lightweight static web-based Matrix Calculator implemented with HTML, CSS, and Vanilla JavaScript powered by math.js. Designed for students and engineers to compute eigenvalues, eigenvectors, and matrix factorizations directly in the browser without requiring a backend server.",
            "Includes built-in matrix presets, input validation, numerical preprocessing, and verification blocks showing recomposed matrices."
        ],
        images: [
            "assets/Projects/Kalkulator_Statis.png",
            "assets/Projects/Kalkulator_Statis_Fitur_Contoh.png",
            "assets/Projects/Kalkulator_Statis_Fitur.png",
            "assets/Projects/Kalkulator_Statis_Hasil.png"
        ],
        techStack: ["HTML5", "CSS3", "Vanilla JavaScript", "math.js", "GitHub Pages"],
        features: [
            "Supports eigenvalues & eigenvectors, diagonalization, LU, Cholesky, Doolittle, and Crout decompositions",
            "Plain-text matrix input parser with built-in example presets",
            "Client-side validation and verification checks (e.g., L × U and P × D × P⁻¹)"
        ]
    },
    project4: {
        category: "Python Web App • 2025",
        title: "Streamlit Matrix Calculator",
        repoUrl: "",
        description: [
            "Interactive Python web application built with Streamlit, NumPy, and SciPy for exploring linear algebra and matrix decompositions.",
            "Provides immediate display of original and preprocessed matrices, decomposition factors (P, L, U, D, P⁻¹), and reconstruction verification."
        ],
        images: [
            "assets/Projects/Kalkulator_Python.png",
            "assets/Projects/Kalkulator_Python_Fitur.png",
            "assets/Projects/Kalkulator_Python_Hasil.png"
        ],
        techStack: ["Python", "Streamlit", "NumPy", "SciPy"],
        features: [
            "Interactive Streamlit interface for single-click linear algebra analysis",
            "Computes eigenvalues/eigenvectors, diagonalization, LU (with permutation), Cholesky, Doolittle, and Crout",
            "Automatic symmetrization and diagonal stability adjustments with clear diagnostic warnings"
        ]
    },
    project5: {
        category: "Web Archive • 2024",
        title: "Portfolio Website (Beta)",
        repoUrl: "",
        description: [
            "Initial static personal portfolio website built with HTML5, CSS3, and Bootstrap 5 as a foundational front-end engineering exercise.",
            "Enhanced with AOS scroll animations, GSAP TextPlugin hero typography, and a Google Apps Script contact endpoint."
        ],
        images: [
            "assets/Projects/Portfolio_Website(Beta).png",
            "assets/Projects/Portfolio_Website(Beta)_Mobile.png"
        ],
        techStack: ["HTML5", "CSS3", "Bootstrap 5", "Vanilla JavaScript", "AOS", "GSAP"],
        features: [
            "Mobile-first responsive layout built with Bootstrap 5 grid and navbar",
            "Animated subtitle transitions powered by GSAP TextPlugin and AOS scroll reveals",
            "Contact form integrated with Google Apps Script"
        ]
    },
    project6: {
        category: "Microcontroller Simulation • 2025",
        title: "Automatic Hand Dryer Simulation",
        repoUrl: "",
        description: [
            "Touchless automatic hand dryer prototype implemented in 8051 assembly (.a51) and verified in Proteus 8 Professional.",
            "The firmware polls infrared obstacle sensor inputs, manages debouncing and timed drying cycles, drives a relay-controlled motor load, and enforces safety run-time limits."
        ],
        images: [
            "assets/Projects/Rangkaian_HandDryer.png",
            "assets/Projects/SourceCode_HandDryer.png"
        ],
        techStack: ["Proteus 8", "8051 Microcontroller", "Keil .a51 Assembly", "Infrared Sensor & Relay"],
        features: [
            "Contactless hand detection via infrared sensor triggering timed motor activation",
            "Low-level 8051 assembly routines for millisecond delay generation and input debouncing",
            "Complete Proteus schematic testbench with virtual instruments for signal verification"
        ]
    },
    project7: {
        category: "Microcontroller Simulation • 2025",
        title: "Automatic Parking System Simulation",
        repoUrl: "",
        description: [
            "A Proteus-simulated Automatic Parking System programmed in 8051 assembly (.a51) featuring interrupt-driven vehicle detection, PWM barrier servo actuation, and real-time 7-segment occupancy counting."
        ],
        images: [
            "assets/Projects/Rangkaian_ParkirOtomatis.png",
            "assets/Projects/SourceCode_ParkirOtomatis.png"
        ],
        techStack: ["Proteus 8", "8051 Microcontroller", "Keil .a51 Assembly", "7-Segment & Servo PWM"],
        features: [
            "External interrupt (INT0) vehicle detection with Timer0 PWM generation for gate control",
            "Real-time vehicle occupancy counter displayed on 7-segment LED via 7447 BCD decoder",
            "Verified end-to-end in Proteus 8 schematic simulation"
        ]
    },
    project8: {
        category: "Robotics Vision • 2024 – 2025",
        title: "YOLOv5 Object Detection in ROS2",
        repoUrl: "",
        description: [
            "Real-time YOLOv5 object detection system integrated into ROS2 using rclpy, PyTorch, and OpenCV for humanoid soccer robot perception.",
            "Separates camera frame acquisition (image_publisher_node) from neural network inference (yolov5_detector_node) with live bounding-box visualization and FPS telemetry."
        ],
        images: [
            "assets/Projects/YOLOv5.jpg",
            "assets/Projects/YOLOv5.mp4"
        ],
        techStack: ["ROS2", "rclpy", "YOLOv5", "PyTorch", "OpenCV", "CvBridge"],
        features: [
            "Modular ROS2 publisher and detector node architecture over sensor_msgs/Image topics",
            "Real-time ball and goalpost detection with GPU/CPU acceleration and live FPS monitoring",
            "Seamless interoperability with downstream ROS2 navigation and decision-making nodes"
        ]
    },
    project9: {
        category: "Robotics Vision • 2025",
        title: "YOLOv12 Object Detection in ROS2",
        repoUrl: "",
        description: [
            "Upgraded real-time robotic vision pipeline integrating Ultralytics YOLOv12 into ROS2 (yolov12_detector_node) for lower inference latency and higher detection accuracy during live matches.",
            "Supports runtime ROS2 parameters for video source, confidence threshold, input resolution, and custom model weights."
        ],
        images: [
            "assets/Projects/YOLOv12.jpg",
            "assets/Projects/YOLOv12.mp4"
        ],
        techStack: ["ROS2", "rclpy", "YOLOv12", "Ultralytics", "OpenCV", "CvBridge"],
        features: [
            "Real-time YOLOv12 inference integrated directly as a standalone ROS2 perception node",
            "Configurable runtime parameters for source stream, weights path, image size, and confidence threshold",
            "Publishes annotated visual streams to detection_output topic with live FPS overlay"
        ]
    }
};

function openProjectModal(projectId) {
    const project = projectsData[projectId];
    if (!project) return;

    const modal = document.getElementById('project-modal');
    document.getElementById('modal-category').textContent = project.category || 'Project Details';
    document.getElementById('modal-title').textContent = project.title;

    // Repo link
    const repoLink = document.getElementById('modal-repo-link');
    if (project.repoUrl) {
        repoLink.href = project.repoUrl;
        repoLink.classList.remove('hidden');
    } else {
        repoLink.classList.add('hidden');
    }

    // Gallery
    const galleryWrapper = document.getElementById('project-gallery-wrapper');
    const gallery = document.getElementById('project-gallery');
    gallery.innerHTML = '';

    if (project.images && project.images.length > 0) {
        galleryWrapper.classList.remove('hidden');
        project.images.forEach((media, index) => {
            const mediaDiv = document.createElement('div');
            mediaDiv.className = 'relative group cursor-pointer rounded-xl overflow-hidden border border-zinc-200 bg-stonesoft';
            const isVideo = /\.(mp4|webm|mov)$/i.test(media);

            if (isVideo) {
                mediaDiv.innerHTML = `
                    <video class="w-full h-48 object-cover" muted loop>
                        <source src="${media}" type="video/mp4">
                    </video>
                    <div class="absolute inset-0 bg-zinc-950/40 group-hover:bg-zinc-950/25 transition-colors flex items-center justify-center">
                        <span class="w-11 h-11 rounded-full bg-white/95 text-zinc-900 flex items-center justify-center shadow">
                            <i class="fas fa-play text-xs ml-0.5"></i>
                        </span>
                    </div>
                `;
                const video = mediaDiv.querySelector('video');
                mediaDiv.addEventListener('mouseenter', () => video.play());
                mediaDiv.addEventListener('mouseleave', () => { video.pause(); video.currentTime = 0; });
                mediaDiv.addEventListener('click', () => openVideoLightbox(media, `${project.title} — Video Demo`));
            } else {
                mediaDiv.innerHTML = `
                    <img src="${media}" alt="${project.title} ${index + 1}" class="w-full h-48 object-cover object-top group-hover:scale-105 transition-transform duration-300">
                    <div class="absolute inset-0 bg-zinc-950/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <span class="px-3 py-1.5 rounded-full bg-white text-zinc-900 text-xs font-semibold">Enlarge</span>
                    </div>
                `;
                mediaDiv.addEventListener('click', () => openLightbox(media, `${project.title} — Preview ${index + 1}`));
            }
            gallery.appendChild(mediaDiv);
        });
    } else {
        galleryWrapper.classList.add('hidden');
    }

    // Description
    const description = document.getElementById('project-description');
    description.innerHTML = '';
    project.description.forEach(text => {
        const p = document.createElement('p');
        p.textContent = text;
        description.appendChild(p);
    });

    // Tech Stack
    const techStack = document.getElementById('project-tech-stack');
    techStack.innerHTML = '';
    project.techStack.forEach(tech => {
        const span = document.createElement('span');
        span.className = 'px-3 py-1 rounded-full bg-tealsoft text-tealbrand text-xs font-semibold';
        span.textContent = tech;
        techStack.appendChild(span);
    });

    // Features
    const features = document.getElementById('project-features');
    features.innerHTML = '';
    project.features.forEach(feat => {
        const li = document.createElement('li');
        li.className = 'flex items-start gap-2.5';
        li.innerHTML = `<i class="fas fa-check text-tealbrand mt-1 text-xs"></i><span>${feat}</span>`;
        features.appendChild(li);
    });

    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

function closeProjectModal() {
    const modal = document.getElementById('project-modal');
    if (modal) modal.classList.add('hidden');
    document.body.style.overflow = 'auto';
}

function openLightbox(imageSrc, caption) {
    const lightboxModal = document.getElementById('image-lightbox');
    const lightboxImage = document.getElementById('lightbox-image');
    const lightboxCaption = document.getElementById('lightbox-caption');

    const videoContainer = lightboxModal.querySelector('.video-container');
    if (videoContainer) videoContainer.style.display = 'none';

    lightboxImage.style.display = 'block';
    lightboxImage.src = imageSrc;
    lightboxCaption.textContent = caption;
    lightboxModal.classList.remove('hidden');
}

function openVideoLightbox(videoSrc, caption) {
    const lightboxModal = document.getElementById('image-lightbox');
    const lightboxImage = document.getElementById('lightbox-image');
    const lightboxCaption = document.getElementById('lightbox-caption');

    lightboxImage.style.display = 'none';

    let videoContainer = lightboxModal.querySelector('.video-container');
    if (!videoContainer) {
        videoContainer = document.createElement('div');
        videoContainer.className = 'video-container w-full max-h-[80vh] flex items-center justify-center';
        videoContainer.innerHTML = `
            <video class="w-full h-auto max-h-[80vh] object-contain rounded-xl bg-black" controls autoplay>
                <source src="" type="video/mp4">
            </video>
        `;
        lightboxImage.parentNode.insertBefore(videoContainer, lightboxImage);
    }

    const video = videoContainer.querySelector('video');
    video.querySelector('source').src = videoSrc;
    video.load();
    videoContainer.style.display = 'flex';

    lightboxCaption.textContent = caption;
    lightboxModal.classList.remove('hidden');
}

function closeLightbox() {
    const lightboxModal = document.getElementById('image-lightbox');
    const videoContainer = lightboxModal.querySelector('.video-container');
    if (videoContainer) {
        const video = videoContainer.querySelector('video');
        if (video) {
            video.pause();
            video.currentTime = 0;
        }
    }
    lightboxModal.classList.add('hidden');
}

// Hero: quiet, drifting network of nodes and links (the site's subject, rendered softly)
(function () {
    const canvas = document.getElementById('net-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const LINK = 150;
    let w = 0, h = 0, dpr = 1, nodes = [], packets = [], raf = null, visible = true;
    const mouse = { x: -9999, y: -9999 };

    function resize() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = canvas.clientWidth; h = canvas.clientHeight;
        canvas.width = w * dpr; canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const count = Math.max(22, Math.min(60, Math.round((w * h) / 22000)));
        nodes = Array.from({ length: count }, () => ({
            x: Math.random() * w, y: Math.random() * h,
            vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25,
            r: 1.6 + Math.random() * 1.8
        }));
        packets = [];
    }

    function frame() {
        ctx.clearRect(0, 0, w, h);
        for (const n of nodes) {
            if (!reduce) {
                n.x += n.vx; n.y += n.vy;
                if (n.x < 0 || n.x > w) n.vx *= -1;
                if (n.y < 0 || n.y > h) n.vy *= -1;
            }
        }
        const links = [];
        for (let i = 0; i < nodes.length; i++) {
            for (let j = i + 1; j < nodes.length; j++) {
                const dx = nodes[i].x - nodes[j].x, dy = nodes[i].y - nodes[j].y;
                const d = Math.hypot(dx, dy);
                if (d < LINK) {
                    links.push([i, j]);
                    ctx.strokeStyle = `rgba(15,76,92,${0.2 * (1 - d / LINK)})`;
                    ctx.lineWidth = 1;
                    ctx.beginPath(); ctx.moveTo(nodes[i].x, nodes[i].y); ctx.lineTo(nodes[j].x, nodes[j].y); ctx.stroke();
                }
            }
            const md = Math.hypot(nodes[i].x - mouse.x, nodes[i].y - mouse.y);
            if (md < 180) {
                ctx.strokeStyle = `rgba(169,122,44,${0.45 * (1 - md / 180)})`;
                ctx.beginPath(); ctx.moveTo(nodes[i].x, nodes[i].y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
            }
        }
        for (const n of nodes) {
            ctx.fillStyle = 'rgba(15,76,92,0.38)';
            ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); ctx.fill();
        }
        if (!reduce) {
            if (links.length && packets.length < 6 && Math.random() < 0.03) {
                const l = links[Math.floor(Math.random() * links.length)];
                packets.push({ a: l[0], b: l[1], t: 0 });
            }
            packets = packets.filter(p => p.t < 1);
            for (const p of packets) {
                p.t += 0.012;
                const A = nodes[p.a], B = nodes[p.b];
                ctx.fillStyle = 'rgba(169,122,44,0.9)';
                ctx.beginPath(); ctx.arc(A.x + (B.x - A.x) * p.t, A.y + (B.y - A.y) * p.t, 2.6, 0, Math.PI * 2); ctx.fill();
            }
        }
        raf = (!reduce && visible) ? requestAnimationFrame(frame) : null;
    }

    function start() { if (!raf) raf = requestAnimationFrame(frame); }

    resize();
    frame();
    window.addEventListener('resize', () => { resize(); if (reduce) frame(); });
    const hero = document.getElementById('home');
    if (hero && !reduce) {
        hero.addEventListener('mousemove', e => {
            const r = canvas.getBoundingClientRect();
            mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
        });
        hero.addEventListener('mouseleave', () => { mouse.x = mouse.y = -9999; });
        new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) start(); }).observe(hero);
    }
})();

// Graceful placeholder for project thumbnails whose image file is missing
document.querySelectorAll('.view-project-area img').forEach(img => {
    const hide = () => { img.style.display = 'none'; img.parentElement.classList.add('img-missing'); };
    if (img.complete && img.naturalWidth === 0) hide();
    img.addEventListener('error', hide);
});

// Projects: show a short list first, expand on demand
document.addEventListener('DOMContentLoaded', () => {
    const grid = document.getElementById('projects-grid');
    const wrap = document.getElementById('projects-more');
    const btn = document.getElementById('toggle-projects');
    if (!grid || !wrap || !btn) return;
    let expanded = false;

    const apply = () => {
        const cards = [...grid.querySelectorAll('.project-card')].filter(c => !c.classList.contains('hidden'));
        const limit = cards[0] && cards[0].classList.contains('featured') ? 5 : 6;
        cards.forEach((c, i) => c.classList.toggle('more-hidden', !expanded && i >= limit));
        wrap.style.display = cards.length <= limit ? 'none' : 'flex';
        btn.textContent = expanded ? 'Show fewer projects' : `Show all projects (${cards.length})`;
        btn.setAttribute('aria-expanded', String(expanded));
    };

    btn.addEventListener('click', () => {
        expanded = !expanded;
        apply();
        if (!expanded) document.getElementById('projects').scrollIntoView({ behavior: 'smooth' });
    });
    document.querySelectorAll('.filter-btn').forEach(b => b.addEventListener('click', () => { expanded = false; apply(); }));
    apply();
});
