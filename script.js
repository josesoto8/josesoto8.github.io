document.addEventListener("DOMContentLoaded", () => {
    // ====================================================
    // 1. NAVEGACIÓN VINCULADA A LOS RADIO BUTTONS
    // ====================================================
    const radios = {
        'rd-1': document.getElementById('sec-inicio'),
        'rd-2': document.getElementById('sec-descargas'),
        'rd-3': document.getElementById('sec-acerca')
    };

    const sections = document.querySelectorAll('.seccion-vista');

    function activarSeccion(radioId) {
        sections.forEach(sec => sec.classList.remove('active'));
        if (radios[radioId]) {
            radios[radioId].classList.add('active');
        }
    }

    document.querySelectorAll('.wrap input[name="radio"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
            activarSeccion(e.target.id);
        });
    });

    // ====================================================
    // 2. DETECCIÓN DE SISTEMA OPERATIVO (FILTRADO DE SUBMENÚS)
    // ====================================================
    const userAgent = window.navigator.userAgent.toLowerCase();
    const platform = window.navigator.platform.toLowerCase();

    // Comprobamos si la máquina corre Linux (excluyendo Android)
    const isAndroid = /android/i.test(userAgent);
    const isLinux = !isAndroid && (userAgent.includes('linux') || platform.includes('linux'));

    // Mostramos solo el instalador de la plataforma correspondiente
    document.querySelectorAll('.os-windows').forEach(el => {
        el.style.display = isLinux ? 'none' : '';
    });

    document.querySelectorAll('.os-linux').forEach(el => {
        el.style.display = isLinux ? '' : 'none';
    });
    
    // ====================================================
    // 3. SUBMENÚS DESPLEGABLES
    // ====================================================
    const menus = document.querySelectorAll('.has-submenu');

    menus.forEach(menu => {
        const trigger = menu.querySelector('.trigger');
        trigger.addEventListener('click', () => {
            menus.forEach(m => {
                if (m !== menu) m.classList.remove('active');
            });
            menu.classList.toggle('active');
        });
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('.has-submenu')) {
            menus.forEach(menu => menu.classList.remove('active'));
        }
    });

    // ====================================================
    // 4. ESTELA DEL RATÓN (DESDE PAG.HTML)
    // ====================================================
    const canvas = document.getElementById('estelaCanvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');

        function ajustarCanvas() {
            const dpr = window.devicePixelRatio || 1;
            canvas.width = window.innerWidth * dpr;
            canvas.height = window.innerHeight * dpr;
            canvas.style.width = window.innerWidth + 'px';
            canvas.style.height = window.innerHeight + 'px';
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
        window.addEventListener('resize', ajustarCanvas);
        ajustarCanvas();

        let puntos = [];
        let iniciado = false;
        let mouse = { x: 0, y: 0 };
        let posActual = { x: 0, y: 0 };
        let ultimoTiempo = performance.now();

        window.addEventListener('mousemove', (e) => {
            mouse.x = e.clientX;
            mouse.y = e.clientY;

            if (!iniciado) {
                posActual.x = mouse.x;
                posActual.y = mouse.y;
                iniciado = true;
            }
        });

        function trazarCurvaContinua(inicio) {
            const total = puntos.length;
            if (total - inicio < 2) return;

            ctx.beginPath();
            ctx.moveTo(puntos[inicio].x, puntos[inicio].y);

            for (let i = inicio + 1; i < total - 1; i++) {
                const midX = (puntos[i].x + puntos[i + 1].x) / 2;
                const midY = (puntos[i].y + puntos[i + 1].y) / 2;
                ctx.quadraticCurveTo(puntos[i].x, puntos[i].y, midX, midY);
            }

            ctx.lineTo(puntos[total - 1].x, puntos[total - 1].y);
            ctx.stroke();
        }

        function animar(tiempoActual) {
            const dt = Math.min((tiempoActual - ultimoTiempo) / 16.67, 2);
            ultimoTiempo = tiempoActual;

            ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

            if (iniciado) {
                const suavidad = 1 - Math.pow(1 - 0.4, dt);
                posActual.x += (mouse.x - posActual.x) * suavidad;
                posActual.y += (mouse.y - posActual.y) * suavidad;

                const ultimo = puntos[puntos.length - 1];
                if (!ultimo || Math.hypot(posActual.x - ultimo.x, posActual.y - ultimo.y) > 2) {
                    puntos.push({
                        x: posActual.x,
                        y: posActual.y,
                        vida: 1.0
                    });
                }
            }

            for (let i = 0; i < puntos.length; i++) {
                puntos[i].vida -= 0.011 * dt;
            }
            puntos = puntos.filter(p => p.vida > 0);

            if (puntos.length >= 2) {
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';

                const capas = Math.min(24, puntos.length - 1);
                for (let c = 0; c < capas; c++) {
                    const progreso = c / capas;
                    const indiceInicio = Math.floor(progreso * (puntos.length - 2));
                    const vidaCapa = puntos[indiceInicio].vida;

                    ctx.strokeStyle = `rgba(255, 255, 255, ${(0.065 * vidaCapa).toFixed(4)})`;
                    ctx.lineWidth = 6 - progreso * 2.5;
                    trazarCurvaContinua(indiceInicio);
                }
            }

            requestAnimationFrame(animar);
        }

        requestAnimationFrame(animar);
    }
});