// admin-socios.js - VERSIÓN FINAL CON MODAL FUNCIONANDO
// ✅ Botón Agregar Socio abre modal correctamente

document.addEventListener('DOMContentLoaded', function() {
    console.log('👥 Sistema de socios inicializado');
    
    verificarAutenticacion();
    
    setTimeout(() => {
        if (window.supabaseClient) {
            console.log('✅ Supabase conectado');
            cargarDatos();
        } else {
            console.error('❌ Supabase no disponible');
            setTimeout(() => cargarDatos(), 1000);
        }
    }, 500);
    
    // Event Listeners
    document.getElementById('btnCerrarSesion')?.addEventListener('click', cerrarSesion);
    
    // ✅ BOTÓN AGREGAR SOCIO - ABRE MODAL
    const btnAgregarSocio = document.getElementById('btnAgregarSocio');
    if (btnAgregarSocio) {
        btnAgregarSocio.addEventListener('click', function(e) {
            e.preventDefault(); // IMPORTANTE: Prevenir comportamiento por defecto
            e.stopPropagation(); // IMPORTANTE: Detener propagación del evento
            console.log('🔘 Abriendo modal...');
            abrirModal();
        });
        console.log('✅ Botón Agregar Socio configurado');
    }
    
    document.getElementById('inputBuscar')?.addEventListener('input', buscarSocios);
});

let sociosGlobal = [];

function verificarAutenticacion() {
    const isLoggedIn = sessionStorage.getItem('isLoggedIn');
    const userType = sessionStorage.getItem('userType');
    
    if (!isLoggedIn || userType !== 'admin') {
        console.log('❌ Acceso no autorizado');
        window.location.href = 'login.html';
        return;
    }
    
    console.log('✅ Usuario autenticado como admin');
}

function cerrarSesion() {
    if (confirm('¿Cerrar sesión?')) {
        console.log('👋 Cerrando sesión...');
        sessionStorage.clear();
        window.location.href = 'login.html';
    }
}

async function cargarDatos() {
    if (!window.supabaseClient) {
        console.error('❌ Supabase no inicializado');
        mostrarError('Error de conexión a la base de datos');
        return;
    }
    
    try {
        console.log('📊 Cargando datos de socios...');
        
        await Promise.all([
            cargarEstadisticas(),
            cargarSocios()
        ]);
        
        console.log('✅ Datos cargados correctamente');
        
    } catch (error) {
        console.error('❌ Error al cargar datos:', error);
        mostrarError('Error al cargar datos: ' + error.message);
    }
}

async function cargarEstadisticas() {
    try {
        console.log('📊 Calculando estadísticas...');
        
        // 1. Socios Activos
        const { data: sociosActivos, error: errorActivos } = await window.supabaseClient
            .from('socios')
            .select('id')
            .eq('estado', 'activo');
        
        if (errorActivos) throw errorActivos;
        
        const { data: todosSocios } = await window.supabaseClient
            .from('socios')
            .select('id');
        
        const totalActivos = sociosActivos?.length || 0;
        const totalSocios = todosSocios?.length || 0;
        
        document.getElementById('sociosActivos').textContent = totalActivos;
        document.getElementById('totalSocios').textContent = totalSocios;
        
        console.log(`✅ Socios activos: ${totalActivos} de ${totalSocios}`);
        
        // 2. Total Eventos Asistidos (suma de todos)
        const { data: sociosConEventos } = await window.supabaseClient
            .from('socios')
            .select('total_eventos_asistidos');
        
        const totalEventos = sociosConEventos
            ? sociosConEventos.reduce((sum, s) => sum + (s.total_eventos_asistidos || 0), 0)
            : 0;
        
        document.getElementById('eventosAsistidos').textContent = totalEventos;
        
        console.log(`✅ Total eventos asistidos: ${totalEventos}`);
        
        // 3. Total Donaciones de Socios (suma de todos)
        const { data: sociosConDonaciones } = await window.supabaseClient
            .from('socios')
            .select('total_donaciones');
        
        const totalDonaciones = sociosConDonaciones
            ? sociosConDonaciones.reduce((sum, s) => sum + parseFloat(s.total_donaciones || 0), 0)
            : 0;
        
        document.getElementById('donacionesSocios').textContent = '$' + Math.round(totalDonaciones).toLocaleString('es-MX');
        
        console.log(`✅ Total donaciones: $${Math.round(totalDonaciones).toLocaleString('es-MX')}`);
        
    } catch (error) {
        console.error('❌ Error en estadísticas:', error);
    }
}

async function cargarSocios() {
    try {
        console.log('👥 Cargando lista de socios...');
        
        // Cargar socios con datos del usuario relacionado
        const { data: socios, error: errorSocios } = await window.supabaseClient
            .from('socios')
            .select(`
                *,
                usuarios (
                    nombre_completo,
                    email,
                    telefono
                )
            `)
            .order('fecha_ingreso', { ascending: false });
        
        if (errorSocios) {
            console.error('Error al cargar socios:', errorSocios);
            throw errorSocios;
        }
        
        if (!socios || socios.length === 0) {
            console.log('⚠️ No hay socios en la base de datos');
            sociosGlobal = [];
            mostrarSocios([]);
            return;
        }
        
        console.log(`✅ ${socios.length} socios cargados`);
        console.log('Muestra de datos:', socios[0]);
        
        sociosGlobal = socios;
        mostrarSocios(socios);
        
    } catch (error) {
        console.error('❌ Error al cargar socios:', error);
        mostrarError('Error al cargar socios: ' + error.message);
    }
}

function mostrarSocios(socios) {
    const tbody = document.getElementById('tablaSocios');
    
    if (!tbody) {
        console.error('❌ No se encontró la tabla con id="tablaSocios"');
        return;
    }
    
    if (!socios || socios.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center; padding: 2rem; color: #6b7280;">
                    No hay socios registrados
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = socios.map(socio => {
        // Formatear fecha
        let fechaFormateada = 'N/A';
        try {
            const [year, month, day] = socio.fecha_ingreso.split('-');
            const fecha = new Date(year, month - 1, day);
            
            fechaFormateada = fecha.toLocaleDateString('es-MX', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
            });
        } catch (e) {
            console.warn('Error al formatear fecha:', e);
        }
        
        // Datos del usuario relacionado
        const nombre = socio.usuarios?.nombre_completo || 'Sin nombre';
        const email = socio.usuarios?.email || 'N/A';
        const telefono = socio.usuarios?.telefono || 'N/A';
        
        // Datos directos de la tabla socios
        const eventos = socio.total_eventos_asistidos || 0;
        const donaciones = Math.round(parseFloat(socio.total_donaciones || 0));
        
        // Estilos de estado
        const estadoStyles = {
            'activo': { bg: '#d1fae5', color: '#065f46', text: 'Activo' },
            'inactivo': { bg: '#fee2e2', color: '#991b1b', text: 'Inactivo' }
        };
        
        const estadoInfo = estadoStyles[socio.estado] || estadoStyles['activo'];
        
        return `
            <tr>
                <td style="font-weight: 600;">${nombre}</td>
                <td style="color: #6b7280;">${email}</td>
                <td style="color: #6b7280;">${telefono}</td>
                <td>${fechaFormateada}</td>
                <td style="text-align: center; font-weight: 600;">${eventos}</td>
                <td style="text-align: right; font-weight: 700; color: #0d5f3a;">$${donaciones.toLocaleString('es-MX')}</td>
                <td>
                    <span style="
                        background: ${estadoInfo.bg};
                        color: ${estadoInfo.color};
                        padding: 0.25rem 0.75rem;
                        border-radius: 6px;
                        font-size: 0.75rem;
                        font-weight: 600;
                        display: inline-block;
                    ">
                        ${estadoInfo.text}
                    </span>
                </td>
            </tr>
        `;
    }).join('');
    
    console.log(`✅ ${socios.length} socios mostrados en la tabla`);
}

function buscarSocios() {
    const input = document.getElementById('inputBuscar');
    if (!input) return;
    
    const termino = input.value.toLowerCase().trim();
    
    if (!termino) {
        mostrarSocios(sociosGlobal);
        return;
    }
    
    const filtrados = sociosGlobal.filter(socio => {
        const nombre = (socio.usuarios?.nombre_completo || '').toLowerCase();
        const email = (socio.usuarios?.email || '').toLowerCase();
        const telefono = (socio.usuarios?.telefono || '').toLowerCase();
        
        return nombre.includes(termino) || 
               email.includes(termino) || 
               telefono.includes(termino);
    });
    
    console.log(`🔍 Filtrado: ${filtrados.length} de ${sociosGlobal.length} socios`);
    mostrarSocios(filtrados);
}

function mostrarError(mensaje) {
    console.error('💥 Error:', mensaje);
    const tbody = document.getElementById('tablaSocios');
    if (tbody) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center; padding: 2rem; color: #ef4444;">
                    ${mensaje}
                </td>
            </tr>
        `;
    }
}

// ✅ FUNCIONES DEL MODAL
function abrirModal() {
    console.log('📂 Abriendo modal...');
    const modal = document.getElementById('modalAgregarSocio');
    if (modal) {
        modal.classList.add('show');
        limpiarFormulario();
        console.log('✅ Modal abierto');
    } else {
        console.error('❌ No se encontró el modal');
    }
}

function cerrarModal() {
    console.log('📂 Cerrando modal...');
    const modal = document.getElementById('modalAgregarSocio');
    if (modal) {
        modal.classList.remove('show');
        limpiarFormulario();
        console.log('✅ Modal cerrado');
    }
}

function limpiarFormulario() {
    const form = document.getElementById('formNuevoSocio');
    if (form) {
        form.reset();
    }
    document.getElementById('modalMessage').innerHTML = '';
    document.querySelectorAll('.form-error').forEach(el => el.textContent = '');
    
    const strengthDiv = document.getElementById('modalPasswordStrength');
    if (strengthDiv) {
        strengthDiv.className = 'password-strength';
    }
    
    const reqDiv = document.getElementById('modalPasswordRequirements');
    if (reqDiv) {
        reqDiv.classList.remove('show');
    }
}

console.log('✅ Sistema de socios con modal corregido cargado');