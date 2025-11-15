
document.addEventListener('DOMContentLoaded', function() {
    // Verificar autenticación
    const isLoggedIn = sessionStorage.getItem('isLoggedIn');
    const userType = sessionStorage.getItem('userType');
    
    if (!isLoggedIn || userType !== 'admin') {
        window.location.href = 'login.html';
        return;
    }
    
    // Inicializar gráfica
    initDonacionesChart();
    
    // Manejar tabs
    const tabs = document.querySelectorAll('.tab-est');
    tabs.forEach(tab => {
        tab.addEventListener('click', function() {
            tabs.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            
            const tabName = this.dataset.tab;
            console.log(`Tab seleccionado: ${tabName}`);
            // Aquí podrías cargar diferentes datos según el tab
        });
    });
    
    // Manejar selector de año
    const yearSelect = document.getElementById('yearSelect');
    if (yearSelect) {
        yearSelect.addEventListener('change', function() {
            console.log(`Año seleccionado: ${this.value}`);
            // Aquí recargarías los datos del año seleccionado
            actualizarDatos(this.value);
        });
    }
    
    // Manejar exportar reporte
    const btnExportar = document.querySelector('.btn-exportar');
    if (btnExportar) {
        btnExportar.addEventListener('click', exportarReporte);
    }
});

function initDonacionesChart() {
    const ctx = document.getElementById('donacionesChart');
    if (!ctx) return;
    
    // Datos de ejemplo
    const data = {
        labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct'],
        datasets: [{
            label: 'Monto',
            data: [3500, 4200, 3800, 5000, 4500, 6500, 5800, 7200, 6800, 8000],
            borderColor: '#6366f1',
            backgroundColor: 'transparent',
            borderWidth: 2,
            pointRadius: 4,
            pointBackgroundColor: '#6366f1',
            pointBorderColor: '#ffffff',
            pointBorderWidth: 2,
            pointHoverRadius: 6,
            tension: 0.4
        }]
    };
    
    const config = {
        type: 'line',
        data: data,
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: '#18181b',
                    padding: 12,
                    titleColor: '#ffffff',
                    bodyColor: '#ffffff',
                    borderColor: '#e4e4e7',
                    borderWidth: 1,
                    displayColors: false,
                    callbacks: {
                        label: function(context) {
                            return '$' + context.parsed.y.toLocaleString() + ' MXN';
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return '$' + (value / 1000).toFixed(0) + 'k';
                        },
                        color: '#71717a',
                        font: {
                            size: 11
                        }
                    },
                    grid: {
                        color: '#f4f4f5',
                        drawBorder: false
                    }
                },
                x: {
                    ticks: {
                        color: '#71717a',
                        font: {
                            size: 11
                        }
                    },
                    grid: {
                        display: false
                    }
                }
            }
        }
    };
    
    new Chart(ctx, config);
}

function actualizarDatos(year) {
    console.log(`Actualizando datos para el año ${year}`);
    // Aquí implementarías la lógica para cargar datos del año seleccionado
    mostrarNotificacion(`Datos actualizados para ${year}`, 'success');
}

function exportarReporte() {
    // Simulación de exportación
    mostrarNotificacion('Generando reporte...', 'info');
    
    setTimeout(() => {
        // Aquí implementarías la lógica real de exportación (PDF, Excel, etc.)
        const year = document.getElementById('yearSelect').value;
        console.log(`Exportando reporte del año ${year}`);
        
        // Simulación de descarga
        mostrarNotificacion('Reporte generado exitosamente', 'success');
    }, 1500);
}

function mostrarNotificacion(mensaje, tipo) {
    const notif = document.createElement('div');
    notif.textContent = mensaje;
    
    const colores = {
        success: { bg: '#d1fae5', text: '#065f46' },
        info: { bg: '#dbeafe', text: '#1e40af' },
        error: { bg: '#fee2e2', text: '#dc2626' }
    };
    
    const color = colores[tipo] || colores.info;
    
    notif.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        background: ${color.bg};
        color: ${color.text};
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        z-index: 1000;
        font-weight: 500;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(notif);
    
    setTimeout(() => {
        notif.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notif.remove(), 300);
    }, 3000);
}

// Agregar animaciones
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;