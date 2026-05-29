// EnterpriseCore - Dynamic Authentication, Navigation Connection & Master Interaction Engine
(function () {
    // 1. Get current page name decoded
    const pageName = decodeURIComponent(window.location.pathname.split('/').pop()) || 'index.html';

    // Ignore authentication checks on index.html
    if (pageName === 'index.html') {
        return;
    }

    // 2. Validate Session
    const sessionRaw = localStorage.getItem('enterpriseCore_session');
    if (!sessionRaw) {
        window.location.href = 'index.html';
        return;
    }

    const session = JSON.parse(sessionRaw);
    const role = session.role;

    // 3. Define Role Permissions and Homepages
    const allowedPages = {
        'admin': ['vista1.html', 'vista2.html', 'vista 4.html', 'vista 5.html', 'vista 6.html', 'vista 7.html', 'vista 8.html', 'vista 9.html', 'vista 10.html', 'vista2.html', 'vista3.html'],
        'cliente': ['vista 6.html'],
        'empleado': ['vista 7.html', 'vista 8.html'],
        'ventas': ['vista 9.html', 'vista1.html'],
        'marketing': ['vista 10.html', 'vista1.html'],
        'dev': ['vista 5.html', 'vista2.html']
    };

    const defaultLanding = {
        'admin': 'vista1.html',
        'cliente': 'vista 6.html',
        'empleado': 'vista 8.html',
        'ventas': 'vista 9.html',
        'marketing': 'vista 10.html',
        'dev': 'vista 5.html'
    };

    // 4. Secure Page Gate
    const isAllowed = allowedPages[role] && allowedPages[role].some(p => pageName.endsWith(p));
    if (!isAllowed) {
        // We will call customAlert here, but defer redirect until accepted
        setTimeout(() => {
            window.customAlert(`Tu cuenta de [${role.toUpperCase()}] no tiene privilegios para acceder a esta sección. Redirigiendo a tu panel principal.`, () => {
                window.location.href = defaultLanding[role];
            });
        }, 100);
        return;
    }

    // 5. Shared Component Injection Configuration
    const linksMeta = {
        'vista1.html': { title: 'Panel de Control', icon: 'dashboard' },
        'vista2.html': { title: 'Sistema Tickets', icon: 'confirmation_number' },
        'vista3.html': { title: 'Gestión Usuarios', icon: 'group' },
        'vista 4.html': { title: 'Aprobación Compras', icon: 'shopping_cart' },
        'vista 5.html': { title: 'Estado Proyectos', icon: 'view_kanban' },
        'vista 6.html': { title: 'Portal de Clientes', icon: 'receipt_long' },
        'vista 7.html': { title: 'Onboarding Empleado', icon: 'badge' },
        'vista 8.html': { title: 'Registro Vacaciones', icon: 'calendar_month' },
        'vista 9.html': { title: 'Alta de Cliente', icon: 'person_add' },
        'vista 10.html': { title: 'Marketing Funnel', icon: 'analytics' }
    };

    // 6. Initialize Custom Dialog Modal Engine
    initCustomDialogEngine();

    // 7. Initialize Mock Database State
    initMockDatabase();

    // 8. Execute layout rewrite on DOMContentLoaded (or immediately if already loaded)
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initLayoutRewrite);
    } else {
        initLayoutRewrite();
    }

    function initLayoutRewrite() {
        rewriteHeader();
        rewriteSidebar();
        rewriteMobileNavBar();
        setupMicroInteractions();
        adaptViewsForRoles();
        bindInteractions(); // Trigger all view-specific interactive handlers!
    }

    // ----------------------------------------------------
    // NEO-BRUTALIST CUSTOM DIALOG MODAL ENGINE
    // ----------------------------------------------------
    function initCustomDialogEngine() {
        // Core modal building function
        window.createCustomModal = function (config) {
            document.body.style.overflow = 'hidden';

            const wrapper = document.createElement('div');
            wrapper.className = "fixed inset-0 z-[100] flex items-center justify-center p-4";

            // Backdrop
            const overlay = document.createElement('div');
            overlay.className = "absolute inset-0 bg-[#0b0c0c]/40 backdrop-blur-[2px] transition-opacity duration-150";

            // Card
            const card = document.createElement('div');
            card.className = "relative w-full max-w-md bg-white border-[3px] border-[#0b0c0c] rounded-sm shadow-[6px_6px_0px_0px_rgba(11,12,12,1)] p-6 z-10 transition-all duration-150 scale-95 opacity-0";
            card.innerHTML = `
                <div class="flex justify-between items-center border-b-2 border-[#0b0c0c] pb-3 mb-4">
                    <h3 class="font-headline-md text-base font-bold text-primary flex items-center gap-2">
                        <span class="material-symbols-outlined text-[#0b0c0c] font-bold">notifications</span>
                        ${config.title}
                    </h3>
                </div>
                <div class="mb-6 font-body-md text-sm text-primary leading-relaxed">
                    ${config.content}
                </div>
                <div class="flex justify-end gap-3" id="custom-modal-buttons"></div>
            `;

            // Append custom buttons
            const btnContainer = card.querySelector('#custom-modal-buttons');
            config.buttons.forEach(btn => {
                const button = document.createElement('button');
                if (btn.type === 'primary') {
                    button.className = "px-5 py-2 bg-[#0b0c0c] text-white font-headline-md text-xs font-bold uppercase tracking-wider border-2 border-[#0b0c0c] shadow-[2px_2px_0px_0px_rgba(0,0,0,0.15)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all rounded-sm";
                } else {
                    button.className = "px-5 py-2 bg-white text-[#0b0c0c] font-headline-md text-xs font-bold uppercase tracking-wider border-2 border-[#0b0c0c] hover:bg-surface-container transition-all rounded-sm active:translate-x-[1px] active:translate-y-[1px]";
                }
                button.textContent = btn.text;
                button.onclick = () => btn.onClick({
                    close: () => {
                        card.classList.add('scale-95', 'opacity-0');
                        overlay.classList.add('opacity-0');
                        setTimeout(() => {
                            wrapper.remove();
                            document.body.style.overflow = '';
                        }, 150);
                    }
                });
                btnContainer.appendChild(button);
            });

            wrapper.appendChild(overlay);
            wrapper.appendChild(card);
            document.body.appendChild(wrapper);

            // Animate In
            setTimeout(() => {
                card.classList.remove('scale-95', 'opacity-0');
                card.classList.add('scale-100', 'opacity-100');
            }, 10);
        };

        // Override default window.alert
        window.customAlert = function (message, callback) {
            window.createCustomModal({
                title: 'Alerta del Sistema',
                content: `<p>${message}</p>`,
                buttons: [
                    { text: 'ACEPTAR', type: 'primary', onClick: (modal) => { modal.close(); if (callback) callback(); } }
                ]
            });
        };
        // Global override so simple alert() calls immediately use our pretty modal
        window.alert = function (msg) { window.customAlert(msg); };

        // Define window.customConfirm
        window.customConfirm = function (message, onConfirm, onCancel) {
            window.createCustomModal({
                title: 'Confirmar Acción',
                content: `<p>${message}</p>`,
                buttons: [
                    { text: 'CANCELAR', type: 'secondary', onClick: (modal) => { modal.close(); if (onCancel) onCancel(); } },
                    { text: 'CONFIRMAR', type: 'primary', onClick: (modal) => { modal.close(); if (onConfirm) onConfirm(); } }
                ]
            });
        };

        // Define window.customPrompt
        window.customPrompt = function (message, defaultValue, onSubmit, onCancel) {
            const inputId = 'custom-prompt-input-' + Math.floor(Math.random() * 1000);
            window.createCustomModal({
                title: 'Entrada de Datos',
                content: `
                    <div class="space-y-3">
                        <label class="font-label-md text-xs font-bold block text-secondary">${message}</label>
                        <input id="${inputId}" class="w-full border-2 border-primary bg-surface p-2.5 font-body-md text-sm focus:ring-0 focus:border-primary shadow-[2px_2px_0px_0px_#0b0c0c] rounded-sm" type="text" value="${defaultValue || ''}">
                    </div>
                `,
                buttons: [
                    { text: 'CANCELAR', type: 'secondary', onClick: (modal) => { modal.close(); if (onCancel) onCancel(); } },
                    {
                        text: 'ACEPTAR', type: 'primary', onClick: (modal) => {
                            const val = document.getElementById(inputId).value.trim();
                            modal.close();
                            if (onSubmit) onSubmit(val);
                        }
                    }
                ]
            });
        };
    }

    // ----------------------------------------------------
    // MOCK DATABASE INITIALIZATION
    // ----------------------------------------------------
    function initMockDatabase() {
        if (!localStorage.getItem('enterpriseCore_tickets')) {
            const defaultTickets = [
                {
                    id: 'TCK-982', name: 'John Doe', email: 'john@company.com', channel: 'Email', status: 'ABIERTO', agent: 'Agente Alpha', elapsed: '48h (EXPIRADO)', subject: 'Error de facturación en factura #8822', messages: [
                        { sender: 'John Doe (Cliente)', time: '12 Oct, 10:20 AM', content: 'Hola, se me cobró dos veces por mi suscripción este mes. Por favor, devuélvame los $29.99 extra.' },
                        { sender: 'Agente Alpha (Soporte)', time: '12 Oct, 11:45 AM', content: 'Hola John, estoy revisando esto ahora mismo. Verificaremos los registros de transacciones.' }
                    ], priority: 'URGENTE', internalNotes: 'Revisar log de Stripe ID 2938-XJ. Podría ser un retraso en los webhooks.'
                },
                {
                    id: 'TCK-983', name: 'Jane Smith', email: 'jane@saas.io', channel: 'Chat', status: 'EN CURSO', agent: 'Agente Beta', elapsed: '2h', subject: 'Fallo de conexión en API de producción', messages: [
                        { sender: 'Jane Smith (Cliente)', time: 'Ayer, 3:00 PM', content: 'Nuestra API está arrojando errores 500 intermitentes desde hace 2 horas.' },
                        { sender: 'Agente Beta (Soporte)', time: 'Ayer, 3:30 PM', content: 'Estamos investigando la base de datos de réplicas.' }
                    ], priority: 'Alta', internalNotes: 'Verificar latencia de ping en nodo regional.'
                },
                {
                    id: 'TCK-984', name: 'Tech Corp', email: 'support@techcorp.biz', channel: 'Teléfono', status: 'ESPERANDO', agent: 'Sin Asignar', elapsed: '15m', subject: 'Solicitud de incremento de límites de cuota', messages: [
                        { sender: 'Tech Corp (Cliente)', time: 'Hoy, 9:00 AM', content: 'Necesitamos duplicar nuestra cuota de peticiones API para la campaña del Black Friday.' }
                    ], priority: 'Media', internalNotes: 'Revisar si su facturación está al día antes de dar el OK.'
                }
            ];
            localStorage.setItem('enterpriseCore_tickets', JSON.stringify(defaultTickets));
        }

        if (!localStorage.getItem('enterpriseCore_users')) {
            const defaultUsers = [
                { name: 'Carlos Rodríguez', email: 'carlos.r@company.com', role: 'Administrador', area: 'IT Services', status: 'Activo', lastSession: 'Hoy, 10:45 AM' },
                { name: 'Ana Martínez', email: 'ana.m@company.com', role: 'Editor', area: 'Marketing', status: 'Activo', lastSession: 'Ayer, 4:20 PM' },
                { name: 'Jaime Sosa', email: 'j.sosa@company.com', role: 'Lector', area: 'Ventas', status: 'Inactivo', lastSession: '15 Oct, 2023' }
            ];
            localStorage.setItem('enterpriseCore_users', JSON.stringify(defaultUsers));
        }

        if (!localStorage.getItem('enterpriseCore_vacations')) {
            const defaultVacations = [
                { id: 'REG-VAC-2026-8902', name: 'Ana Martínez', type: 'Vacaciones Verano', dates: '15 Ago - 20 Ago', status: 'APROBADO', days: 5, emision: '15/08/2026', vencimiento: '20/08/2026', approver: 'Rodrigo López (RRHH)' },
                { id: 'REG-VAC-2026-4712', name: 'Ana Martínez', type: 'Semana Santa', dates: '03 Abr - 07 Abr', status: 'USADO', days: 5, emision: '03/04/2026', vencimiento: '07/04/2026', approver: 'Karina (RRHH)' }
            ];
            localStorage.setItem('enterpriseCore_vacations', JSON.stringify(defaultVacations));
            localStorage.setItem('enterpriseCore_vacation_balance', JSON.stringify({ available: 12, used: 8, pending: 3 }));
        }

        if (!localStorage.getItem('enterpriseCore_leads')) {
            const defaultLeads = [
                {
                    name: 'Inversiones Globales S.A.', source: 'Web', value: '$12,000', stage: 'Negociación', contact: 'Roberto Méndez', date: '12/10/2023', nextAction: 'Enviar borrador de contrato final para firma antes del viernes.', history: [
                        { type: 'call', title: 'Llamada de seguimiento', time: 'Ayer a las 14:00 - Por Pato (Ventas)', note: 'Solicitaron una revisión del presupuesto de licencias.' },
                        { type: 'mail', title: 'Propuesta enviada', time: '05/11/2023 - Sistema automático', note: '' }
                    ]
                },
                {
                    name: 'Distribuidora Norte', source: 'Evento', value: '$4,500', stage: 'Contactado', contact: 'María Delgado', date: '18/10/2023', nextAction: 'Llamar mañana a primera hora para coordinar demo.', history: [
                        { type: 'call', title: 'Contacto en Stand', time: '18/10/2023 - Cinthia (Marketing)', note: 'Interesados en la suite de logística.' }
                    ]
                },
                {
                    name: 'Tech Solutions', source: 'Referido', value: '$25,000', stage: 'Propuesta', contact: 'Alejandro Ruiz', date: '22/10/2023', nextAction: 'Agendar reunión de presentación técnica.', history: [
                        { type: 'mail', title: 'Correo introductorio', time: '22/10/2023 - Pato (Ventas)', note: 'Introducción comercial enviada.' }
                    ]
                }
            ];
            localStorage.setItem('enterpriseCore_leads', JSON.stringify(defaultLeads));
        }

        if (!localStorage.getItem('enterpriseCore_dashboard_todo')) {
            const defaultTodo = [
                { text: 'Vincular tickets a vista de detalle', checked: true },
                { text: 'Añadir interruptor de modo oscuro', checked: false },
                { text: 'Mapear estado de API a datos reales', checked: false }
            ];
            localStorage.setItem('enterpriseCore_dashboard_todo', JSON.stringify(defaultTodo));
        }
    }

    // ----------------------------------------------------
    // LAYOUT REWRITERS
    // ----------------------------------------------------
    function rewriteHeader() {
        const header = document.querySelector('header');
        if (!header) return;

        const badgeColors = {
            'admin': 'bg-[#ba1a1a] text-white border-2 border-primary shadow-[2px_2px_0px_0px_#0b0c0c]',
            'cliente': 'bg-[#2e7d32] text-white border-2 border-primary shadow-[2px_2px_0px_0px_#0b0c0c]',
            'empleado': 'bg-[#fef9c3] text-[#0b0c0c] border-2 border-primary shadow-[2px_2px_0px_0px_#0b0c0c]',
            'ventas': 'bg-[#1565c0] text-white border-2 border-primary shadow-[2px_2px_0px_0px_#0b0c0c]',
            'marketing': 'bg-[#6a1b9a] text-white border-2 border-primary shadow-[2px_2px_0px_0px_#0b0c0c]',
            'dev': 'bg-[#37474f] text-white border-2 border-primary shadow-[2px_2px_0px_0px_#0b0c0c]'
        };

        const badgeClass = badgeColors[role] || 'bg-primary text-white border-2 border-primary';
        const roleLabel = {
            'admin': 'Administrador',
            'cliente': 'Cliente',
            'empleado': 'Empleado',
            'ventas': 'Vendedor',
            'marketing': 'Marketing',
            'dev': 'Developer'
        }[role] || role;

        header.innerHTML = `
            <div class="flex items-center gap-4">
                <span class="material-symbols-outlined text-primary text-3xl font-bold">domain</span>
                <span class="font-headline-md text-xl font-bold text-primary hidden sm:inline-block">EnterpriseCore</span>
                <span class="inline-block px-2.5 py-0.5 text-xs font-bold ${badgeClass} uppercase tracking-wider rounded">${roleLabel}</span>
            </div>
            
            <div class="flex items-center gap-4">
                <div class="relative hidden lg:block">
                    <input class="border-2 border-primary bg-surface px-4 py-1.5 w-64 text-sm font-label-md focus:ring-0 focus:border-primary shadow-[2px_2px_0px_0px_#0b0c0c] rounded" id="global-search-input" placeholder="Buscar..." type="text">
                </div>
                
                <div class="flex items-center gap-1.5">
                    <button class="material-symbols-outlined text-primary p-1.5 hover:bg-surface-container-low transition-colors active:scale-95">notifications</button>
                    <button class="material-symbols-outlined text-primary p-1.5 hover:bg-surface-container-low transition-colors active:scale-95" onclick="window.customAlert('Centro de ayuda de EnterpriseCore. Consulta a TI en ext. 444.')">help</button>
                </div>
                
                <div class="flex items-center gap-3 ml-2 border-l-2 border-primary/20 pl-4">
                    <div class="text-right hidden md:block">
                        <p class="font-bold text-xs font-headline-md text-primary leading-tight">${session.name}</p>
                        <p class="text-[10px] text-secondary italic font-body-md leading-none">${session.company || 'EnterpriseCore Inc.'}</p>
                    </div>
                    <div class="w-8 h-8 border-2 border-primary shadow-[2px_2px_0px_0px_#0b0c0c] overflow-hidden rounded-sm">
                        <img alt="Avatar de usuario" class="w-full h-full object-cover" src="${session.avatar}">
                    </div>
                </div>
            </div>
        `;
    }

    function rewriteSidebar() {
        const aside = document.querySelector('aside');
        if (!aside) return;

        const userPages = allowedPages[role] || [];
        let navHtml = "";

        userPages.forEach(p => {
            if (!linksMeta[p]) return;
            const meta = linksMeta[p];
            const isActive = pageName.endsWith(p);

            if (isActive) {
                navHtml += `
                    <a class="flex items-center gap-3 bg-[#e3e2e2] text-primary border-2 border-primary m-2 p-3 font-label-md shadow-[2px_2px_0px_0px_#0b0c0c] rounded active:scale-95 transition-transform" href="${p}">
                        <span class="material-symbols-outlined font-bold">${meta.icon}</span>
                        <span class="font-bold">${meta.title}</span>
                    </a>
                `;
            } else {
                navHtml += `
                    <a class="flex items-center gap-3 text-secondary p-4 hover:bg-surface-container-low transition-colors font-label-md" href="${p}">
                        <span class="material-symbols-outlined">${meta.icon}</span>
                        <span>${meta.title}</span>
                    </a>
                `;
            }
        });

        aside.innerHTML = `
            <div class="p-6 border-b-2 border-primary bg-surface-container-low">
                <h2 class="font-headline-md text-sm font-bold text-primary uppercase tracking-wide">Consola Interna</h2>
                <p class="text-[10px] text-secondary">Control de Herramientas</p>
            </div>
            
            <nav class="flex-grow py-3 overflow-y-auto flex flex-col gap-0.5">
                ${navHtml}
            </nav>
            
            <div class="p-4 border-t-2 border-primary bg-surface-container-low">
                <button onclick="window.logout()" class="flex items-center gap-3 text-secondary hover:text-error w-full p-2.5 rounded hover:bg-error-container hover:text-on-error-container transition-all font-label-md">
                    <span class="material-symbols-outlined">logout</span>
                    <span class="font-bold">Cerrar Sesión</span>
                </button>
            </div>
        `;
    }

    function rewriteMobileNavBar() {
        const mobileNav = document.querySelector('nav.md\\:hidden, div.md\\:hidden.fixed.bottom-0');
        if (!mobileNav) return;

        const userPages = allowedPages[role] || [];
        const displayPages = userPages.slice(0, 4);

        let mobileHtml = "";
        displayPages.forEach(p => {
            if (!linksMeta[p]) return;
            const meta = linksMeta[p];
            const isActive = pageName.endsWith(p);
            const activeColorClass = isActive ? "text-primary font-bold" : "text-secondary";

            mobileHtml += `
                <a class="flex flex-col items-center gap-1 ${activeColorClass}" href="${p}">
                    <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' ${isActive ? '1' : '0'}">${meta.icon}</span>
                    <span class="text-[10px] font-label-sm">${meta.title.split(' ')[0]}</span>
                </a>
            `;
        });

        mobileHtml += `
            <button class="flex flex-col items-center gap-1 text-secondary" onclick="window.logout()">
                <span class="material-symbols-outlined">logout</span>
                <span class="text-[10px] font-label-sm">Salir</span>
            </button>
        `;

        mobileNav.className = "md:hidden fixed bottom-0 left-0 right-0 h-16 bg-surface border-t-2 border-primary flex justify-around items-center z-50 shadow-[0_-4px_10px_rgba(0,0,0,0.05)]";
        mobileNav.innerHTML = mobileHtml;
    }

    function setupMicroInteractions() {
        document.querySelectorAll('.sketch-border-md, .sketch-border-sm, .sketch-border-lg, .sketch-card').forEach(card => {
            card.style.transition = 'all 0.1s ease';
            card.addEventListener('mouseenter', () => {
                card.style.transform = 'translate(-2px, -2px)';
            });
            card.addEventListener('mouseleave', () => {
                card.style.transform = 'translate(0px, 0px)';
            });
        });
    }

    // ----------------------------------------------------
    // ROLE VIEW ADAPTERS
    // ----------------------------------------------------
    function adaptViewsForRoles() {
        // Vista 8: Vacaciones
        if (pageName.includes('vista 8.html')) {
            if (role === 'empleado') {
                const headings = document.querySelectorAll('h4');
                headings.forEach(h => {
                    if (h.textContent.includes('Vista de Jefe')) {
                        const card = h.closest('.sketch-border-lg');
                        if (card) card.style.display = 'none';
                    }
                });
            }
        }

        // Vista 7: Onboarding
        if (pageName.includes('vista 7.html')) {
            if (role === 'empleado') {
                const title = document.querySelector('h1.font-headline-lg');
                if (title) title.textContent = "Mi Ficha de Incorporación (Empleado)";

                const badge = document.querySelector('.bg-tertiary-fixed');
                if (badge) {
                    badge.textContent = "Estado: En Proceso";
                    badge.className = "bg-green-100 text-green-800 font-label-md text-label-md px-3 py-1 sketch-border-1 font-bold";
                }

                const rightHeadings = document.querySelectorAll('h3');
                rightHeadings.forEach(h => {
                    if (h.textContent.includes('Contexto del Proyecto') || h.textContent.includes('Usuarios que la usan')) {
                        const art = h.closest('article, div');
                        if (art) art.style.display = 'none';
                    }
                });

                const absoluteDivs = document.querySelectorAll('.absolute');
                absoluteDivs.forEach(d => {
                    if (d.textContent.includes('ACCESOS A CREAR')) {
                        const art = d.closest('article');
                        if (art) art.style.display = 'none';
                    }
                });

                const btn = document.querySelector('button[onclick="handleSubmit()"]');
                if (btn) {
                    btn.innerHTML = '<span class="material-symbols-outlined">save</span> Confirmar y Guardar Mis Datos';
                }
            }
        }
    }

    // ----------------------------------------------------
    // VIEW-SPECIFIC INTERACTIONS BINDER (Vista por Vista)
    // ----------------------------------------------------
    function bindInteractions() {
        if (pageName.includes('vista1.html')) {
            bindVista1();
        }
        else if (pageName.includes('vista2.html')) {
            bindVista2();
        }
        else if (pageName.includes('vista3.html')) {
            bindVista3();
        }
        else if (pageName.includes('vista 4.html')) {
            bindVista4();
        }
        else if (pageName.includes('vista 5.html')) {
            bindVista5();
        }
        else if (pageName.includes('vista 6.html')) {
            bindVista6();
        }
        else if (pageName.includes('vista 7.html')) {
            bindVista7();
        }
        else if (pageName.includes('vista 8.html')) {
            bindVista8();
        }
        else if (pageName.includes('vista 9.html')) {
            bindVista9();
        }
        else if (pageName.includes('vista 10.html')) {
            bindVista10();
        }
    }

    // VISTA 1: Dashboard
    function bindVista1() {
        const rangeBtns = document.querySelectorAll('.lg\\:col-span-2 button');
        if (rangeBtns.length >= 2) {
            rangeBtns.forEach(btn => {
                btn.addEventListener('click', function () {
                    rangeBtns.forEach(b => b.className = "px-2 py-1 text-label-sm btn-press");
                    this.className = "sketch-border-sm px-2 py-1 text-label-sm btn-press bg-surface-container-high";

                    const bars = document.querySelectorAll('.relative.w-full.aspect-video .bg-primary-container, .relative.w-full.aspect-video .bg-primary');
                    bars.forEach(bar => {
                        const randomHeight = Math.floor(Math.random() * 60 + 35) + '%';
                        bar.style.height = randomHeight;
                    });
                });
            });
        }

        const qaButtons = document.querySelectorAll('.grid-cols-2 button, .grid-cols-4 button');
        qaButtons.forEach(btn => {
            const label = btn.textContent.trim();
            if (label.includes('Nuevo Proyecto')) {
                btn.onclick = () => window.location.href = 'vista 5.html';
            } else if (label.includes('Enviar Factura')) {
                btn.onclick = () => window.location.href = 'vista 6.html';
            } else if (label.includes('Invitar Usuario')) {
                btn.onclick = () => window.location.href = 'vista 3.html';
            } else if (label.includes('Reporte Completo')) {
                btn.onclick = () => window.customAlert('Generando y procesando reporte completo de consola...');
            }
        });

        const todoContainer = document.querySelector('.sticky-note p.underline + ul');
        if (todoContainer) {
            const renderTodo = () => {
                const todoList = JSON.parse(localStorage.getItem('enterpriseCore_dashboard_todo'));
                todoContainer.innerHTML = todoList.map((item, idx) => `
                    <li class="flex items-center gap-2 cursor-pointer py-0.5 hover:bg-yellow-200" onclick="toggleTodo(${idx})">
                        <span class="material-symbols-outlined text-sm font-bold">${item.checked ? 'check_box' : 'check_box_outline_blank'}</span>
                        <span class="${item.checked ? 'line-through text-secondary' : ''}">${item.text}</span>
                    </li>
                `).join('');
            };

            window.toggleTodo = function (idx) {
                const todoList = JSON.parse(localStorage.getItem('enterpriseCore_dashboard_todo'));
                todoList[idx].checked = !todoList[idx].checked;
                localStorage.setItem('enterpriseCore_dashboard_todo', JSON.stringify(todoList));
                renderTodo();
            };

            renderTodo();
        }
    }

    // VISTA 2: Tickets
    function bindVista2() {
        const tBody = document.querySelector('tbody.divide-y-2');
        const detailModal = document.getElementById('ticket-detail');
        const createModal = document.getElementById('create-modal');

        let activeTicketIdx = null;

        window.renderTicketsTable = function () {
            if (!tBody) return;
            const tickets = JSON.parse(localStorage.getItem('enterpriseCore_tickets'));

            const stateFilter = document.querySelector('.bg-surface-container.border-2:nth-of-type(1)')?.value || 'Todos los Estados';
            const agentFilter = document.querySelector('.bg-surface-container.border-2:nth-of-type(2)')?.value || 'Sin Asignar';
            const channelFilter = document.querySelector('.bg-surface-container.border-2:nth-of-type(3)')?.value || 'Todos los Canales';

            let filtered = tickets;
            if (stateFilter !== 'Todos los Estados') {
                filtered = filtered.filter(t => t.status.toUpperCase() === stateFilter.toUpperCase());
            }
            if (agentFilter === 'Sin Asignar') {
                // none
            } else if (agentFilter) {
                filtered = filtered.filter(t => t.agent.toUpperCase().includes(agentFilter.toUpperCase()));
            }

            tBody.innerHTML = filtered.map((t, idx) => {
                let badgeColor = "bg-yellow-200";
                if (t.status === 'EN CURSO') badgeColor = "bg-blue-200";
                else if (t.status === 'RESUELTO') badgeColor = "bg-green-200";

                let elapsedColor = t.elapsed.includes('EXPIRADO') ? "text-error" : "text-secondary";

                return `
                    <tr class="hover:bg-surface-container-low cursor-pointer" onclick="openLiveTicketDetail('${t.id}')">
                        <td class="p-4 font-label-md">${t.id}</td>
                        <td class="p-4">
                            <div class="font-label-md font-bold">${t.name}</div>
                            <div class="text-[10px] text-secondary">${t.email}</div>
                        </td>
                        <td class="p-4 flex items-center gap-2">
                            <span class="material-symbols-outlined text-sm">${t.channel === 'Email' ? 'mail' : t.channel === 'Chat' ? 'chat' : 'phone'}</span>
                            <span class="font-label-sm">${t.channel}</span>
                        </td>
                        <td class="p-4">
                            <span class="${badgeColor} border-2 border-primary px-2.5 py-0.5 font-label-sm rounded-full">${t.status}</span>
                        </td>
                        <td class="p-4 font-label-md">${t.agent}</td>
                        <td class="p-4 font-label-md ${elapsedColor} flex items-center gap-1">
                            <span class="material-symbols-outlined text-base">${t.elapsed.includes('EXPIRADO') ? 'warning' : 'schedule'}</span>
                            ${t.elapsed}
                        </td>
                        <td class="p-4">
                            <button class="sketch-border-sm px-3 py-1 hover:bg-[#e3e2e2] font-bold">VER</button>
                        </td>
                    </tr>
                `;
            }).join('');
        };

        window.openLiveTicketDetail = function (ticketId) {
            const tickets = JSON.parse(localStorage.getItem('enterpriseCore_tickets'));
            const idx = tickets.findIndex(t => t.id === ticketId);
            if (idx === -1) return;

            activeTicketIdx = idx;
            const t = tickets[idx];

            document.getElementById('ticket-detail').classList.remove('hidden');

            document.querySelector('#ticket-detail h3').textContent = `Ticket #${t.id}`;
            document.querySelector('#ticket-detail header p').textContent = `Asunto: ${t.subject}`;

            const chatLog = document.querySelector('#ticket-detail .flex-1.overflow-auto > .space-y-4');
            if (chatLog) {
                chatLog.innerHTML = t.messages.map(m => {
                    const isClient = m.sender.includes('Cliente');
                    const bubbleBg = isClient ? 'bg-surface-container-lowest' : 'bg-primary-container text-white';
                    const alignment = isClient ? '' : 'items-end';
                    return `
                        <div class="flex flex-col gap-1.5 ${alignment}">
                            <div class="flex justify-between font-label-sm w-full">
                                <span class="font-bold">${m.sender}</span>
                                <span class="text-secondary">${m.time}</span>
                            </div>
                            <div class="sketch-border-sm p-4 ${bubbleBg} max-w-[85%] rounded">
                                ${m.content}
                            </div>
                        </div>
                    `;
                }).join('') + `
                    <div class="bg-yellow-50 border-2 border-dashed border-primary p-4 sketch-fill relative mt-4">
                        <div class="font-label-sm font-bold text-secondary mb-2 flex items-center gap-1">
                            <span class="material-symbols-outlined text-sm">lock</span>
                            NOTA INTERNA (Privada)
                        </div>
                        <p class="font-label-md">${t.internalNotes}</p>
                    </div>
                `;
            }

            const sidebar = document.querySelector('#ticket-detail aside');
            if (sidebar) {
                sidebar.querySelector('select:nth-of-type(1)').value = t.agent;
                sidebar.querySelector('select:nth-of-type(2)').value = t.status;
                sidebar.querySelector('select:nth-of-type(3)').value = t.priority;
                sidebar.querySelector('.sketch-border-sm.p-3 .font-bold').textContent = t.name;
                sidebar.querySelector('.text-error.font-bold').innerHTML = `<span class="material-symbols-outlined">alarm_on</span> EXPIRADO ${t.elapsed.split(' ')[0]}`;
            }

            sidebar.querySelectorAll('select').forEach((sel, selIdx) => {
                sel.onchange = function () {
                    const ticketsDB = JSON.parse(localStorage.getItem('enterpriseCore_tickets'));
                    if (selIdx === 0) ticketsDB[activeTicketIdx].agent = this.value;
                    else if (selIdx === 1) ticketsDB[activeTicketIdx].status = this.value;
                    else if (selIdx === 2) ticketsDB[activeTicketIdx].priority = this.value;

                    localStorage.setItem('enterpriseCore_tickets', JSON.stringify(ticketsDB));
                    renderTicketsTable();
                };
            });
        };

        const sendBtn = document.querySelector('#ticket-detail button.bg-primary');
        const replyText = document.querySelector('#ticket-detail textarea');
        if (sendBtn && replyText) {
            sendBtn.onclick = function () {
                const text = replyText.value.trim();
                if (!text) return;

                const ticketsDB = JSON.parse(localStorage.getItem('enterpriseCore_tickets'));
                const t = ticketsDB[activeTicketIdx];

                t.messages.push({
                    sender: `Agente Support (${session.name})`,
                    time: 'Justo ahora',
                    content: text
                });
                t.status = 'EN CURSO';

                localStorage.setItem('enterpriseCore_tickets', JSON.stringify(ticketsDB));
                replyText.value = '';
                openLiveTicketDetail(t.id);
                renderTicketsTable();
            };
        }

        document.querySelectorAll('.sketch-border-sm.bg-surface select').forEach(sel => {
            sel.addEventListener('change', renderTicketsTable);
        });

        const createForm = document.querySelector('#create-modal form');
        if (createForm) {
            createForm.onsubmit = function (e) {
                e.preventDefault();
                const email = this.querySelector('input[type="email"]').value;
                const subject = this.querySelector('input[type="text"]').value;
                const channel = this.querySelector('select:nth-of-type(1)').value;
                const priority = this.querySelector('select:nth-of-type(2)').value;
                const desc = this.querySelector('textarea').value;

                const ticketsDB = JSON.parse(localStorage.getItem('enterpriseCore_tickets'));
                const newId = `TCK-${Math.floor(Math.random() * 900 + 100)}`;
                const newTicket = {
                    id: newId,
                    name: email.split('@')[0],
                    email: email,
                    channel: channel.includes('Email') ? 'Email' : channel.includes('Chat') ? 'Chat' : 'Teléfono',
                    status: 'ABIERTO',
                    agent: 'Sin Asignar',
                    elapsed: '1m',
                    subject: subject,
                    messages: [
                        { sender: `${email.split('@')[0]} (Cliente)`, time: 'Hoy, Recién', content: desc }
                    ],
                    priority: priority,
                    internalNotes: 'Ticket generado manualmente en consola por ' + session.name
                };

                ticketsDB.unshift(newTicket);
                localStorage.setItem('enterpriseCore_tickets', JSON.stringify(ticketsDB));

                this.reset();
                closeModal();
                renderTicketsTable();
                window.customAlert(`¡Ticket ${newId} Creado Exitosamente!`);
            };
        }

        renderTicketsTable();
    }

    // VISTA 3: Gestión de Usuarios
    function bindVista3() {
        const tBody = document.querySelector('tbody.divide-y-2');
        const drawer = document.getElementById('drawer');
        const overlay = document.getElementById('drawerOverlay');
        const searchInput = document.querySelector('input[placeholder="Buscar usuarios..."]');

        let activeUserIdx = null;

        window.renderUsersTable = function () {
            if (!tBody) return;
            const users = JSON.parse(localStorage.getItem('enterpriseCore_users'));
            const query = searchInput?.value.trim().toLowerCase() || "";

            let filtered = users;
            if (query) {
                filtered = filtered.filter(u => u.name.toLowerCase().includes(query) || u.email.toLowerCase().includes(query));
            }

            tBody.innerHTML = filtered.map((u, idx) => `
                <tr class="hover:bg-surface-container-low transition-colors">
                    <td class="p-4 flex items-center space-x-3 border-r-2 border-primary">
                        <div class="w-10 h-10 sketch-border-thin bg-secondary-container flex items-center justify-center text-secondary">
                            <span class="material-symbols-outlined">person</span>
                        </div>
                        <div>
                            <p class="font-label-md font-bold">${u.name}</p>
                            <p class="text-xs text-secondary">${u.email}</p>
                        </div>
                    </td>
                    <td class="p-4 border-r-2 border-primary">
                        <span class="sketch-border-thin px-2 py-0.5 text-xs">${u.role}</span>
                    </td>
                    <td class="p-4 border-r-2 border-primary">${u.area}</td>
                    <td class="p-4 border-r-2 border-primary">
                        <span class="flex items-center text-xs">
                            <span class="w-2 h-2 rounded-full ${u.status === 'Activo' ? 'bg-green-500' : 'bg-yellow-400'} mr-2 border border-black"></span>
                            ${u.status}
                        </span>
                    </td>
                    <td class="p-4 border-r-2 border-primary text-xs">${u.lastSession}</td>
                    <td class="p-4 text-center space-x-2">
                        <button class="material-symbols-outlined text-secondary hover:text-primary active:scale-90 transition-transform font-bold" onclick="openEditUserDrawer('${u.email}')">edit</button>
                        <button class="material-symbols-outlined text-secondary hover:text-primary active:scale-90 transition-transform font-bold" onclick="window.customAlert('Historial de Auditoría de ${u.name} enviado al log.')">visibility</button>
                    </td>
                </tr>
            `).join('');
        };

        window.openEditUserDrawer = function (email) {
            const users = JSON.parse(localStorage.getItem('enterpriseCore_users'));
            const idx = users.findIndex(u => u.email === email);
            if (idx === -1) return;

            activeUserIdx = idx;
            const u = users[idx];

            drawer.classList.remove('translate-x-full');
            overlay.classList.remove('hidden');

            drawer.querySelector('input[type="text"]').value = u.name;
            drawer.querySelector('input[type="email"]').value = u.email;
            drawer.querySelector('select').value = u.role;
        };

        const saveChangesBtn = drawer.querySelector('.p-6.border-t-2 button');
        if (saveChangesBtn) {
            saveChangesBtn.onclick = function () {
                const users = JSON.parse(localStorage.getItem('enterpriseCore_users'));
                users[activeUserIdx].name = drawer.querySelector('input[type="text"]').value;
                users[activeUserIdx].email = drawer.querySelector('input[type="email"]').value;
                users[activeUserIdx].role = drawer.querySelector('select').value;

                localStorage.setItem('enterpriseCore_users', JSON.stringify(users));
                toggleDrawer();
                renderUsersTable();
                window.customAlert("Cambios guardados con éxito!");
            };
        }

        if (searchInput) {
            searchInput.addEventListener('input', renderUsersTable);
        }

        const deleteConfirmBtn = document.getElementById('deleteBtn');
        if (deleteConfirmBtn) {
            deleteConfirmBtn.onclick = function () {
                if (activeUserIdx === null) return;
                const users = JSON.parse(localStorage.getItem('enterpriseCore_users'));
                const deletedName = users[activeUserIdx].name;

                users.splice(activeUserIdx, 1);
                localStorage.setItem('enterpriseCore_users', JSON.stringify(users));

                closeModal();
                if (!drawer.classList.contains('translate-x-full')) toggleDrawer();
                renderUsersTable();
                window.customAlert(`El usuario ${deletedName} ha sido eliminado permanentemente del sistema.`);
            };
        }

        const newUserBtn = document.querySelector('button.sketch-border.sketch-fill-primary');
        if (newUserBtn) {
            newUserBtn.onclick = function () {
                window.customPrompt("Escribe el nombre del nuevo usuario:", "", (name) => {
                    if (!name) return;
                    window.customPrompt("Escribe el correo electrónico de acceso:", "", (email) => {
                        if (!email) return;
                        window.customPrompt("Escribe el rol (Administrador, Editor, Lector):", "Editor", (role) => {
                            if (!role) return;

                            const users = JSON.parse(localStorage.getItem('enterpriseCore_users'));
                            users.push({
                                name: name,
                                email: email,
                                role: role,
                                area: 'Operaciones',
                                status: 'Activo',
                                lastSession: 'Recién Creado'
                            });
                            localStorage.setItem('enterpriseCore_users', JSON.stringify(users));
                            renderUsersTable();
                            window.customAlert(`¡Usuario ${name} registrado con éxito en LocalStorage!`);
                        });
                    });
                });
            };
        }

        renderUsersTable();
    }

    // VISTA 4: Compras
    function bindVista4() {
        const approveBtn = document.querySelector('button.bg-\\[\\#dcfce7\\]');
        const rejectBtn = document.querySelector('button.bg-\\[\\#fee2e2\\]');
        const statusBadge = document.querySelector('.flex.items-center.justify-between .font-bold');
        const pulseCircle = document.querySelector('.flex.items-center.justify-between .w-3');

        if (approveBtn) {
            approveBtn.onclick = function () {
                if (pulseCircle) pulseCircle.className = "w-3 h-3 bg-green-500 rounded-full border border-black";
                if (statusBadge) statusBadge.textContent = "COMPRA APROBADA";
                window.customAlert("¡Compra aprobada con éxito! Descargando Orden de Compra autorizada...", () => {
                    descargarCompraPDF('OC-2026-9041', 'TechLogistics S.A.', 'Infraestructura y Ops', '$4,250.00', 4);
                });
            };
        }

        if (rejectBtn) {
            rejectBtn.onclick = function () {
                if (pulseCircle) pulseCircle.className = "w-3 h-3 bg-red-500 rounded-full border border-black";
                if (statusBadge) statusBadge.textContent = "COMPRA RECHAZADA";
                window.customAlert("¡Compra Rechazada! Se ha enviado la notificación de denegación al departamento solicitante.");
            };
        }
    }

    // VISTA 5: Proyectos Board
    function bindVista5() {
        const detailModal = document.getElementById('detail-modal');

        const projectData = {
            'Migración Cloud': { desc: 'Planificación e infraestructura para migrar el núcleo del clúster SAP a la nube corporativa AWS.', lead: 'Sarah Jenkins', qa: 'Peter L.', tags: ['Fase 1 AWS', 'Seguridad IAM'] },
            'Rediseño de App': { desc: 'Rediseño completo de la interfaz móvil híbrida para clientes, mejorando la usabilidad, navegación y los formularios de compra.', lead: 'Marcus Thorne', qa: 'Sofia G.', tags: ['Wireframes', 'Tailwind', 'Beta iOS'] },
            'API Gateway V2': { desc: 'Desarrollo de la pasarela de APIs unificada de alta velocidad para soportar picos de peticiones concurrentes.', lead: 'Alex River', qa: 'Marcus T.', tags: ['NodeJS', 'Caching Redis', 'Rate limit'] },
            'Payment SDK': { desc: 'Kit de desarrollo de pasarelas de pago locales para agilizar el checkout de las facturas RUC.', lead: 'Elena Rodriguez', qa: 'Dave Smith', tags: ['Visa API', 'PCI Compliance'] },
            'Módulo de Auth': { desc: 'Consolidación de protocolos de autenticación SSO y MFA para toda la suite EnterpriseCore.', lead: 'Dave Smith', qa: 'Elena R.', tags: ['OAuth2.0', 'MFA Token'] }
        };

        window.openDetail = function (title) {
            const data = projectData[title] || { desc: 'Descripción del proyecto wireframe de EnterpriseCore.', lead: 'Líder', qa: 'Colaborador', tags: [] };

            document.getElementById('modal-title').textContent = title;
            document.querySelector('#detail-modal section p').textContent = data.desc;

            const team = document.querySelector('#detail-modal section .flex-wrap');
            if (team) {
                team.innerHTML = `
                    <div class="sketch-border-1 px-3 py-1 bg-surface-container text-label-sm">Líder: ${data.lead}</div>
                    <div class="sketch-border-1 px-3 py-1 bg-surface-container text-label-sm">QA: ${data.qa}</div>
                    <div class="sketch-border-1 px-3 py-1 bg-[#fef9c3] text-label-sm">Fase: Activa</div>
                `;
            }

            detailModal.classList.remove('hidden');
            document.body.style.overflow = 'hidden';
        };

        const newProjBtn = document.querySelector('button.bg-primary');
        if (newProjBtn) {
            newProjBtn.onclick = function () {
                window.customPrompt("Escribe el nombre del nuevo proyecto:", "", (name) => {
                    if (!name) return;
                    window.customPrompt("Nombre del líder del proyecto:", session.name, (lead) => {
                        if (!lead) return;

                        const col = document.querySelector('.kanban-board .flex-col:nth-of-type(1) .flex-col');
                        const card = document.createElement('div');
                        card.className = "sketch-card bg-white p-4 cursor-pointer mt-3";
                        card.innerHTML = `
                            <div class="flex justify-between items-start mb-2">
                                <h4 class="font-label-md text-label-md font-bold">${name}</h4>
                                <span class="w-3 h-3 rounded-full bg-secondary-fixed"></span>
                            </div>
                            <div class="flex flex-col gap-1 text-[12px] font-label-sm text-secondary">
                                <p>Líder: ${lead}</p>
                                <p>Finaliza: 30 días</p>
                            </div>
                            <div class="mt-4 pt-2 border-t border-dashed border-primary flex justify-between items-center">
                                <span class="px-2 py-0.5 sketch-border-1 bg-surface-container-low text-[10px] uppercase">Planeado</span>
                                <span class="material-symbols-outlined text-[16px]">more_horiz</span>
                            </div>
                        `;
                        card.onclick = () => openDetail(name);
                        col.appendChild(card);
                        window.customAlert(`¡Proyecto "${name}" añadido exitosamente a Evaluación!`);
                    });
                });
            };
        }
    }

    // VISTA 6: Portal Cliente
    function bindVista6() {
        const searchInput = document.querySelector('input[placeholder="Buscar..."]');
        const filterSelect = document.querySelector('select');
        const rows = document.querySelectorAll('tbody tr');

        function filterInvoices() {
            const query = searchInput?.value.trim().toLowerCase() || "";
            const statusFilter = filterSelect?.value.toUpperCase() || "TODOS";

            rows.forEach(row => {
                const invoiceNo = row.querySelector('td:first-of-type').textContent.trim().toLowerCase();
                const statusSpan = row.querySelector('td:nth-of-type(5) span');
                const statusText = statusSpan ? statusSpan.textContent.trim().toUpperCase() : "";

                const matchesQuery = query === "" || invoiceNo.includes(query);
                const matchesStatus = statusFilter.includes("TODOS") || statusText.includes(statusFilter);

                if (matchesQuery && matchesStatus) {
                    row.style.display = "";
                } else {
                    row.style.display = "none";
                }
            });
        }

        if (searchInput) searchInput.addEventListener('input', filterInvoices);
        if (filterSelect) filterSelect.addEventListener('change', filterInvoices);

        const supportBtn = document.querySelector('button.bg-white.px-8.py-3');
        if (supportBtn) {
            supportBtn.onclick = function () {
                window.customPrompt("Por favor describe brevemente tu consulta sobre la facturación:", "", (desc) => {
                    if (!desc) return;

                    const tickets = JSON.parse(localStorage.getItem('enterpriseCore_tickets'));
                    const newId = `TCK-${Math.floor(Math.random() * 900 + 100)}`;
                    tickets.unshift({
                        id: newId,
                        name: 'Importadora del Callao S.A. (Cliente)',
                        email: 'cliente@importadora.com',
                        channel: 'Web Portal',
                        status: 'ABIERTO',
                        agent: 'Sin Asignar',
                        elapsed: '1m',
                        subject: 'Consulta de Facturación Portal',
                        messages: [
                            { sender: 'Importadora Callao (Cliente)', time: 'Hoy, Recién', content: desc }
                        ],
                        priority: 'Alta',
                        internalNotes: 'Ticket generado automáticamente desde el Portal de Clientes.'
                    });
                    localStorage.setItem('enterpriseCore_tickets', JSON.stringify(tickets));
                    window.customAlert(`¡Ticket de soporte creado exitosamente con el ID ${newId}! Un agente te responderá a la brevedad.`);
                });
            };
        }
    }

    // VISTA 7: Onboarding
    function bindVista7() {
        const checks = document.querySelectorAll('label.cursor-pointer');
        const progressBar = document.querySelector('.bg-primary-fixed-dim');
        const progressLabel = document.querySelector('.bg-surface.p-6 .font-headline-md');
        const finalLabel = document.querySelector('.bg-surface.p-6 .font-label-md');

        function updateProgress() {
            let total = checks.length;
            let checkedCount = 0;
            checks.forEach(lbl => {
                const box = lbl.querySelector('div');
                if (box && box.innerHTML.includes('check')) {
                    checkedCount++;
                }
            });

            const percent = Math.round((checkedCount / total) * 100);
            if (progressBar) progressBar.style.width = `${percent}%`;
            if (progressLabel) progressLabel.textContent = `Estado del proceso: ${checkedCount} de ${total} pasos completados`;
            if (finalLabel) finalLabel.textContent = `${percent}% Finalizado`;
        }

        checks.forEach(lbl => {
            lbl.addEventListener('click', () => {
                setTimeout(updateProgress, 50);
            });
        });

        const formSubmitBtn = document.querySelector('main button.bg-primary');
        if (formSubmitBtn) {
            formSubmitBtn.onclick = function () {
                const name = document.querySelector('input[placeholder="Ej. Juan Pérez"]')?.value;
                const dni = document.querySelector('input[placeholder="12345678X"]')?.value;

                if (!name || !dni) {
                    const alertDiv = document.getElementById('error-alert');
                    if (alertDiv) {
                        alertDiv.classList.remove('hidden');
                        setTimeout(() => alertDiv.classList.add('hidden'), 4000);
                    }
                    return;
                }

                const toast = document.getElementById('success-toast');
                if (toast) {
                    toast.classList.remove('hidden');
                    toast.classList.remove('translate-y-20');

                    setTimeout(() => {
                        toast.classList.add('translate-y-20');
                        setTimeout(() => toast.classList.add('hidden'), 500);
                    }, 4000);
                }

                window.customAlert(`¡Ficha de onboarding de ${name} guardada exitosamente en el sistema!`);
            };
        }
    }

    // VISTA 8: Vacaciones
    function bindVista8() {
        const histDiv = document.querySelector('.divide-primary\\/20, .space-y-4');

        window.renderVacationHistory = function () {
            let histDiv = null;
            document.querySelectorAll('h4').forEach(h => {
                if (h.textContent.includes('Historial')) {
                    histDiv = h.nextElementSibling || h.parentElement.querySelector('.space-y-4');
                }
            });
            if (!histDiv) return;
            const vacations = JSON.parse(localStorage.getItem('enterpriseCore_vacations'));

            let html = '<div class="space-y-4">';
            vacations.forEach(v => {
                let badgeColor = "bg-green-100 text-green-800";
                if (v.status === 'PENDIENTE') badgeColor = "bg-yellow-100 text-yellow-800";
                else if (v.status === 'RECHAZADO') badgeColor = "bg-red-100 text-red-800";

                html += `
                    <div class="flex items-center justify-between border-b border-primary/20 pb-2">
                        <div>
                            <p class="font-label-md">${v.type}</p>
                            <p class="text-label-sm text-secondary">${v.dates}</p>
                        </div>
                        <div class="flex items-center gap-2">
                            <span class="${badgeColor} text-label-sm px-2 py-0.5 sketch-border-sm font-bold">${v.status}</span>
                            ${v.status === 'APROBADO' || v.status === 'USADO' ? `
                                <button onclick="descargarVacacionesPDF('${v.name}', '${v.days} días', '${v.dates.split(' - ')[0]}', '${v.dates.split(' - ')[1]}', '${v.approver}', '${v.status}')" class="p-1 hover:bg-surface-container transition-colors" title="Descargar Constancia PDF">
                                    <span class="material-symbols-outlined text-[20px]">picture_as_pdf</span>
                                </button>
                            ` : ''}
                        </div>
                    </div>
                `;
            });
            html += '</div>';
            histDiv.innerHTML = html;
        };

        window.renderVacationBalances = function () {
            const bal = JSON.parse(localStorage.getItem('enterpriseCore_vacation_balance'));
            const cards = document.querySelectorAll('.tarjeta-de-saldo, .lg\\:col-span-8 .grid-cols-3 .sketch-border-lg');
            if (cards.length >= 3) {
                cards[0].querySelector('.text-headline-lg').textContent = bal.available;
                cards[1].querySelector('.text-headline-lg').textContent = bal.used;
                cards[2].querySelector('.text-headline-lg').textContent = bal.pending;
            }
        };

        const sendRequestBtn = document.querySelector('button.sketch-drop');
        if (sendRequestBtn) {
            sendRequestBtn.onclick = function () {
                const desc = document.querySelector('textarea').value.trim();
                const daysNum = 5;

                const vacations = JSON.parse(localStorage.getItem('enterpriseCore_vacations'));
                const bal = JSON.parse(localStorage.getItem('enterpriseCore_vacation_balance'));

                if (bal.available < daysNum) {
                    window.customAlert("Error: No cuentas con suficientes días disponibles en tu balance.");
                    return;
                }

                vacations.unshift({
                    id: `REG-VAC-2026-${Math.floor(Math.random() * 9000 + 1000)}`,
                    name: session.name,
                    type: 'Vacación Solicitada',
                    dates: '12 Jun - 16 Jun',
                    status: 'PENDIENTE',
                    days: daysNum,
                    emision: '12/06/2026',
                    vencimiento: '16/06/2026',
                    approver: 'Rodrigo López (RRHH)'
                });

                bal.available -= daysNum;
                bal.pending += daysNum;

                localStorage.setItem('enterpriseCore_vacations', JSON.stringify(vacations));
                localStorage.setItem('enterpriseCore_vacation_balance', JSON.stringify(bal));
                document.querySelector('textarea').value = '';

                renderVacationHistory();
                renderVacationBalances();
                window.customAlert(`¡Solicitud enviada! Se ha registrado el descuento temporal de ${daysNum} días en tu balance.`);
            };
        }

        const checkBtn = document.querySelector('.bg-primary.text-on-primary.sketch-border-sm');
        const crossBtn = document.querySelector('.w-8.h-8.sketch-border-sm.flex.items-center.justify-center.hover\\:bg-surface-container-highest');

        if (checkBtn) {
            checkBtn.onclick = function () {
                const vacations = JSON.parse(localStorage.getItem('enterpriseCore_vacations'));
                const bal = JSON.parse(localStorage.getItem('enterpriseCore_vacation_balance'));

                const pIdx = vacations.findIndex(v => v.status === 'PENDIENTE');
                if (pIdx !== -1) {
                    vacations[pIdx].status = 'APROBADO';

                    bal.pending -= vacations[pIdx].days;
                    bal.used += vacations[pIdx].days;

                    localStorage.setItem('enterpriseCore_vacations', JSON.stringify(vacations));
                    localStorage.setItem('enterpriseCore_vacation_balance', JSON.stringify(bal));

                    renderVacationHistory();
                    renderVacationBalances();
                    window.customAlert(`¡Solicitud de vacaciones aprobada oficialmente para ${vacations[pIdx].name}!`);
                } else {
                    window.customAlert("No hay solicitudes de descanso pendientes de aprobación.");
                }
            };
        }

        if (crossBtn) {
            crossBtn.onclick = function () {
                const vacations = JSON.parse(localStorage.getItem('enterpriseCore_vacations'));
                const bal = JSON.parse(localStorage.getItem('enterpriseCore_vacation_balance'));

                const pIdx = vacations.findIndex(v => v.status === 'PENDIENTE');
                if (pIdx !== -1) {
                    vacations[pIdx].status = 'RECHAZADO';

                    bal.available += vacations[pIdx].days;
                    bal.pending -= vacations[pIdx].days;

                    localStorage.setItem('enterpriseCore_vacations', JSON.stringify(vacations));
                    localStorage.setItem('enterpriseCore_vacation_balance', JSON.stringify(bal));

                    renderVacationHistory();
                    renderVacationBalances();
                    window.customAlert("Solicitud rechazada. Los días se devolvieron al balance del colaborador.");
                } else {
                    window.customAlert("No hay solicitudes pendientes en este momento.");
                }
            };
        }

        renderVacationHistory();
        renderVacationBalances();
    }

    // VISTA 9: CRM Alta Cliente
    function bindVista9() {
        const formSubmit = document.querySelector('button.sketch-button-primary');
        if (formSubmit) {
            formSubmit.onclick = function (e) {
                e.preventDefault();
                const businessName = document.querySelector('input[placeholder="Ej: Corp Soluciones S.A."]').value.trim();
                const ruc = document.getElementById('ruc-input').value.trim();

                if (!businessName || !ruc) {
                    window.customAlert("Por favor rellena todos los campos obligatorios.");
                    return;
                }

                const modal = document.getElementById('success-modal');
                if (modal) {
                    modal.classList.remove('hidden');
                }

                window.customAlert(`¡Cliente ${businessName} (RUC: ${ruc}) de alta con éxito en el CRM!`);
            };
        }
    }

    // VISTA 10: Marketing Funnel
    function bindVista10() {
        const detailPanel = document.getElementById('lead-detail-panel');
        const listBody = document.getElementById('lead-table-body');

        window.selectStage = function (stageName) {
            document.getElementById('stage-title').innerText = 'Detalle: Etapa ' + stageName;

            const leads = JSON.parse(localStorage.getItem('enterpriseCore_leads'));
            const filtered = leads.filter(l => l.stage.toLowerCase() === stageName.toLowerCase());

            if (listBody) {
                listBody.innerHTML = filtered.map(l => `
                    <tr class="border-b border-primary-fixed hover:bg-surface-container-low cursor-pointer transition-colors" onclick="openLeadPanel('${l.name}')">
                        <td class="p-4 font-bold border-r border-primary-fixed">${l.name}</td>
                        <td class="p-4 border-r border-primary-fixed">${l.source}</td>
                        <td class="p-4 border-r border-primary-fixed">${l.value}</td>
                        <td class="p-4"><span class="material-symbols-outlined text-primary">visibility</span></td>
                    </tr>
                `).join('') || `<tr><td colspan="4" class="p-4 text-center text-secondary">No hay prospectos en la etapa ${stageName}.</td></tr>`;
            }
        };

        window.openLeadPanel = function (leadName) {
            const leads = JSON.parse(localStorage.getItem('enterpriseCore_leads'));
            const l = leads.find(lead => lead.name === leadName);
            if (!l) return;

            detailPanel.classList.remove('hidden');

            document.getElementById('panel-lead-name').textContent = l.name;
            document.querySelector('#lead-detail-panel span.bg-primary-container').textContent = `Etapa: ${l.stage}`;
            document.querySelector('#lead-detail-panel p.font-body-md').textContent = l.contact;
            document.querySelector('#lead-detail-panel .bg-primary p.text-label-sm').textContent = l.nextAction;

            const histContainer = document.querySelector('#lead-detail-panel .space-y-4');
            if (histContainer) {
                histContainer.innerHTML = l.history.map(h => `
                    <div class="flex gap-3">
                        <div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-on-primary">
                            <span class="material-symbols-outlined text-[16px]">${h.type === 'call' ? 'call' : 'mail'}</span>
                        </div>
                        <div>
                            <p class="font-label-sm font-bold">${h.title}</p>
                            <p class="font-label-sm text-secondary">${h.time}</p>
                            ${h.note ? `<p class="text-label-sm mt-1 italic">"${h.note}"</p>` : ''}
                        </div>
                    </div>
                `).join('');
            }

            const compBtn = document.querySelector('#lead-detail-panel button.bg-surface');
            if (compBtn) {
                compBtn.onclick = function () {
                    window.customAlert(`¡Acción comercial completada con éxito para ${l.name}!`, () => {
                        l.nextAction = "Ninguna acción pendiente en el ciclo actual.";
                        l.history.unshift({
                            type: 'mail',
                            title: 'Tarea Completada',
                            time: 'Justo ahora - Por ' + session.name,
                            note: 'Siguiente acción marcada como completada en embudo.'
                        });

                        const leadsDB = JSON.parse(localStorage.getItem('enterpriseCore_leads'));
                        const dbIdx = leadsDB.findIndex(lead => lead.name === l.name);
                        leadsDB[dbIdx] = l;
                        localStorage.setItem('enterpriseCore_leads', JSON.stringify(leadsDB));

                        openLeadPanel(l.name);
                    });
                };
            }
        };
    }

    // Global Log Out function with beautiful confirmation
    window.logout = function () {
        window.customConfirm('¿Seguro que deseas cerrar la sesión en la consola EnterpriseCore?', () => {
            localStorage.removeItem('enterpriseCore_session');
            window.location.href = 'index.html';
        });
    };

})();
