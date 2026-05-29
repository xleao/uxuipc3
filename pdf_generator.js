// EnterpriseCore - High Fidelity PDF Voucher Generator
(function() {

    // Helper: Ensure jsPDF library is loaded on demand
    function checkJsPDF(callback) {
        if (window.jspdf && window.jspdf.jsPDF) {
            callback(window.jspdf.jsPDF);
        } else {
            // Load jsPDF from CDN dynamically if not present
            console.log("Loading jsPDF CDN dynamically...");
            const script = document.createElement('script');
            script.src = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";
            script.onload = () => {
                setTimeout(() => {
                    if (window.jspdf && window.jspdf.jsPDF) {
                        callback(window.jspdf.jsPDF);
                    } else {
                        alert("Error: No se pudo cargar el motor PDF. Inténtalo de nuevo.");
                    }
                }, 200);
            };
            document.head.appendChild(script);
        }
    }

    // Neo-Brutalist Programmatic Box Drawer for PDF
    function drawNeoBrutalistBox(doc, jsPDF, x, y, w, h, bgRGB = [255, 255, 255], shadow = 2) {
        // 1. Draw solid shadow
        doc.setFillColor(11, 12, 12);
        doc.rect(x + shadow, y + shadow, w, h, 'F');
        
        // 2. Draw border and fill
        doc.setFillColor(bgRGB[0], bgRGB[1], bgRGB[2]);
        doc.setDrawColor(11, 12, 12);
        doc.setLineWidth(0.6);
        doc.rect(x, y, w, h, 'FD');
    }

    // 1. INVOICE VOUCHER PDF GENERATION (vista 6.html)
    window.descargarFacturaPDF = function(invoiceNo, emision, vencimiento, montoStr, estado) {
        checkJsPDF((jsPDFClass) => {
            const doc = new jsPDFClass({
                orientation: 'portrait',
                unit: 'mm',
                format: 'a4'
            });

            // Set background color of PDF page
            doc.setFillColor(249, 249, 249);
            doc.rect(0, 0, 210, 297, 'F');

            // Draw border around the page
            doc.setDrawColor(11, 12, 12);
            doc.setLineWidth(0.5);
            doc.rect(8, 8, 194, 281);

            // Document Header Box (Branding)
            drawNeoBrutalistBox(doc, jsPDFClass, 15, 15, 180, 28, [238, 238, 238], 2.5);
            
            // Branding Text
            doc.setFont("helvetica", "bold");
            doc.setFontSize(22);
            doc.setTextColor(11, 12, 12);
            doc.text("EnterpriseCore", 20, 27);
            
            doc.setFont("helvetica", "normal");
            doc.setFontSize(9);
            doc.setTextColor(94, 94, 94);
            doc.text("SISTEMA DE FACTURACIÓN UNIFICADO", 20, 33);
            doc.text("RUC: 20987654321 • LIMA, PERÚ", 20, 38);

            // Invoice Info Box
            drawNeoBrutalistBox(doc, jsPDFClass, 125, 20, 62, 18, [254, 249, 195], 1.5);
            doc.setFont("helvetica", "bold");
            doc.setFontSize(11);
            doc.text(`FACTURA ELECTRÓNICA`, 128, 26);
            doc.setFontSize(13);
            doc.text(`${invoiceNo}`, 128, 33);

            // General Metadata: Company & Client Grid
            // Seller info (Left)
            doc.setFont("helvetica", "bold");
            doc.setFontSize(11);
            doc.setTextColor(11, 12, 12);
            doc.text("EMISOR:", 15, 55);
            doc.setFont("helvetica", "normal");
            doc.setFontSize(9.5);
            doc.text("EnterpriseCore Software Solutions", 15, 61);
            doc.text("Av. Javier Prado Este 1020, San Isidro", 15, 66);
            doc.text("contacto@enterprisecore.com", 15, 71);

            // Client info (Right)
            doc.setFont("helvetica", "bold");
            doc.setFontSize(11);
            doc.text("ADQUIRENTE / CLIENTE:", 110, 55);
            doc.setFont("helvetica", "normal");
            doc.setFontSize(9.5);
            doc.text("Importadora del Callao S.A.", 110, 61);
            doc.text("RUC: 20123456789", 110, 66);
            doc.text("Av. Argentina 4055, Callao, Perú", 110, 71);

            // Invoice Dates & State Box
            drawNeoBrutalistBox(doc, jsPDFClass, 15, 80, 180, 20, [255, 255, 255], 2);
            doc.setFont("helvetica", "bold");
            doc.setFontSize(9);
            doc.text("FECHA EMISIÓN", 20, 88);
            doc.text("FECHA VENCIMIENTO", 65, 88);
            doc.text("CONDICIÓN PAGO", 115, 88);
            doc.text("ESTADO", 160, 88);

            doc.setFont("helvetica", "normal");
            doc.setFontSize(9.5);
            doc.text(emision, 20, 94);
            doc.text(vencimiento, 65, 94);
            doc.text("Crédito 30 Días", 115, 94);
            
            // Draw colorful stamp based on state
            let stampColor = [227, 226, 226]; // grey
            let stampText = estado.toUpperCase();
            if (stampText.includes("PAGADA")) {
                stampColor = [200, 230, 201]; // soft green
                doc.setTextColor(46, 125, 50);
            } else if (stampText.includes("PENDIENTE")) {
                stampColor = [255, 249, 196]; // soft yellow
                doc.setTextColor(245, 124, 0);
            } else if (stampText.includes("VENCIDA")) {
                stampColor = [255, 205, 210]; // soft red
                doc.setTextColor(198, 40, 40);
            }
            doc.setFont("helvetica", "bold");
            doc.text(stampText, 160, 94);
            doc.setTextColor(11, 12, 12);

            // Items breakdown Table Headers
            drawNeoBrutalistBox(doc, jsPDFClass, 15, 110, 180, 10, [11, 12, 12], 0);
            doc.setFont("helvetica", "bold");
            doc.setFontSize(9.5);
            doc.setTextColor(255, 255, 255);
            doc.text("DESCRIPCIÓN DEL SERVICIO", 20, 116.5);
            doc.text("CANT", 130, 116.5);
            doc.text("P. UNIT (USD)", 148, 116.5);
            doc.text("IMPORTE (USD)", 178, 116.5, { align: 'right' });

            // Table Content
            drawNeoBrutalistBox(doc, jsPDFClass, 15, 120, 180, 45, [255, 255, 255], 1.5);
            doc.setTextColor(11, 12, 12);
            doc.setFont("helvetica", "normal");
            doc.setFontSize(9.5);

            // Map standard item descriptions based on total invoice cost
            let description = "Consultoría en UX/UI y Consolidación de Procesos EnterpriseCore";
            const numericAmount = parseFloat(montoStr.replace(/[^0-9.]/g, ''));
            
            if (numericAmount === 4500) {
                description = "Soporte Técnico Especializado e Infraestructura Cloud (Mensual)";
            } else if (numericAmount === 3200) {
                description = "Consultoría de Arquitectura y Auditoría UX/UI Enterprise";
            } else if (numericAmount === 1750) {
                description = "Renovación de Licencias SaaS Core Enterprise (Anual)";
            } else if (numericAmount === 3000) {
                description = "Integración de Sistemas CRM Salesforce + SAP API Gateway";
            }

            // Draw Item row 1
            doc.text(description, 20, 130, { maxWidth: 105 });
            doc.text("1.00", 130, 130);
            
            const subtotalNum = numericAmount / 1.18;
            const taxNum = numericAmount - subtotalNum;

            doc.text(`$${subtotalNum.toFixed(2)}`, 148, 130);
            doc.text(`$${subtotalNum.toFixed(2)}`, 190, 130, { align: 'right' });

            // Totals breakdown (Right bottom)
            const summaryStart = 180;
            doc.setDrawColor(11, 12, 12);
            doc.setLineWidth(0.4);
            doc.line(120, summaryStart, 195, summaryStart);

            doc.setFont("helvetica", "normal");
            doc.setFontSize(9.5);
            doc.text("SUBTOTAL (USD):", 125, summaryStart + 6);
            doc.text(`$${subtotalNum.toFixed(2)}`, 190, summaryStart + 6, { align: 'right' });

            doc.text("I.G.V. 18% (USD):", 125, summaryStart + 12);
            doc.text(`$${taxNum.toFixed(2)}`, 190, summaryStart + 12, { align: 'right' });

            // Total Box
            drawNeoBrutalistBox(doc, jsPDFClass, 120, summaryStart + 16, 75, 10, [254, 249, 195], 1);
            doc.setFont("helvetica", "bold");
            doc.setFontSize(11);
            doc.text("TOTAL FACTURADO:", 123, summaryStart + 22.5);
            doc.text(`$${numericAmount.toFixed(2)}`, 192, summaryStart + 22.5, { align: 'right' });

            // Sello Grande de Garantía (stamp)
            drawNeoBrutalistBox(doc, jsPDFClass, 15, 185, 95, 30, [238, 238, 238], 1);
            doc.setFont("helvetica", "bold");
            doc.setFontSize(9);
            doc.text("CERTIFICACIÓN DIGITAL SEGURA", 18, 192);
            doc.setFont("helvetica", "normal");
            doc.setFontSize(8);
            doc.text(`Hash: SHA-256 / 8b4c59aef1e3100234a980`, 18, 198);
            doc.text("Comprobante firmado digitalmente conforme a ley.", 18, 204);
            doc.text("EnterpriseCore Security • Facturación Autorizada.", 18, 210);

            // Draw a decorative bar at the bottom
            drawNeoBrutalistBox(doc, jsPDFClass, 15, 235, 180, 18, [11, 12, 12], 0);
            doc.setFont("helvetica", "bold");
            doc.setFontSize(10);
            doc.setTextColor(255, 255, 255);
            doc.text("¡GRACIAS POR TRABAJAR CON NOSOTROS!", 105, 246, { align: 'center' });

            // Save PDF
            doc.save(`voucher-${invoiceNo}.pdf`);
        });
    };

    // 2. PURCHASE APPROVAL VOUCHER PDF GENERATION (vista 4.html)
    window.descargarCompraPDF = function(codigo, proveedor, area, montoStr, itemsCount) {
        checkJsPDF((jsPDFClass) => {
            const doc = new jsPDFClass({
                orientation: 'portrait',
                unit: 'mm',
                format: 'a4'
            });

            // BG
            doc.setFillColor(249, 249, 249);
            doc.rect(0, 0, 210, 297, 'F');
            doc.setDrawColor(11, 12, 12);
            doc.setLineWidth(0.5);
            doc.rect(8, 8, 194, 281);

            // Header Box
            drawNeoBrutalistBox(doc, jsPDFClass, 15, 15, 180, 28, [238, 238, 238], 2.5);
            doc.setFont("helvetica", "bold");
            doc.setFontSize(22);
            doc.setTextColor(11, 12, 12);
            doc.text("EnterpriseCore", 20, 27);
            doc.setFont("helvetica", "normal");
            doc.setFontSize(9);
            doc.setTextColor(94, 94, 94);
            doc.text("ORDEN DE COMPRA Y ADQUISICIONES INTERNAS", 20, 33);
            doc.text("AUTORIZADA POR SISTEMA DE APROBACIÓN DE COMPRAS", 20, 38);

            // Codigo Box
            drawNeoBrutalistBox(doc, jsPDFClass, 122, 20, 65, 18, [254, 249, 195], 1.5);
            doc.setFont("helvetica", "bold");
            doc.setFontSize(11);
            doc.setTextColor(11, 12, 12);
            doc.text(`CÓDIGO DE ORDEN`, 125, 26);
            doc.setFontSize(13);
            doc.text(`${codigo}`, 125, 33);

            // Status Badge
            drawNeoBrutalistBox(doc, jsPDFClass, 15, 55, 180, 24, [200, 230, 201], 2);
            doc.setFont("helvetica", "bold");
            doc.setFontSize(14);
            doc.setTextColor(46, 125, 50);
            doc.text("ESTADO: APROBADA TOTALMENTE", 22, 65);
            doc.setFont("helvetica", "normal");
            doc.setFontSize(9);
            doc.setTextColor(11, 12, 12);
            doc.text("Esta orden cuenta con el respaldo presupuestario y la firma de gerencia autorizada.", 22, 72);

            // Details Grid
            doc.setFont("helvetica", "bold");
            doc.setFontSize(11);
            doc.text("DETALLES DE LA ADQUISICIÓN:", 15, 92);
            
            drawNeoBrutalistBox(doc, jsPDFClass, 15, 96, 180, 48, [255, 255, 255], 1.5);
            doc.setFont("helvetica", "bold");
            doc.setFontSize(10);
            doc.text("PROVEEDOR:", 20, 106);
            doc.text("ÁREA SOLICITANTE:", 20, 114);
            doc.text("CANTIDAD DE ÍTEMS:", 20, 122);
            doc.text("FECHA APROBACIÓN:", 20, 130);
            doc.text("MÉTODO DE PAGO:", 20, 138);

            doc.setFont("helvetica", "normal");
            doc.text(proveedor, 65, 106);
            doc.text(area, 65, 114);
            doc.text(`${itemsCount} ítems autorizados`, 65, 122);
            doc.text(new Date().toLocaleDateString('es-PE'), 65, 130);
            doc.text("Transferencia Bancaria Directa (Factura 30 días)", 65, 138);

            // Total Amount Box
            drawNeoBrutalistBox(doc, jsPDFClass, 15, 160, 180, 22, [254, 249, 195], 2);
            doc.setFont("helvetica", "bold");
            doc.setFontSize(12);
            doc.text("MONTO TOTAL PRESUPUESTO AUTORIZADO (USD)", 22, 169);
            doc.setFontSize(18);
            doc.text(montoStr, 22, 178);

            // Security block
            drawNeoBrutalistBox(doc, jsPDFClass, 15, 200, 180, 32, [243, 243, 243], 1.5);
            doc.setFont("helvetica", "bold");
            doc.setFontSize(10);
            doc.text("Sello Digital de Seguridad Presupuestal", 20, 208);
            doc.setFont("helvetica", "normal");
            doc.setFontSize(8.5);
            doc.text("Código de Validación: ECO-PO-" + Math.floor(Math.random() * 900000 + 100000), 20, 214);
            doc.text("Autorizadores: Rodrigo López (Administración) & Carla Sánchez (Gerencia de Finanzas)", 20, 220);
            doc.text("Este comprobante sirve como aval formal para la emisión de facturas por parte del proveedor.", 20, 226);

            // Signature Blocks
            doc.line(40, 265, 90, 265);
            doc.line(120, 265, 170, 265);
            doc.setFontSize(8.5);
            doc.setFont("helvetica", "bold");
            doc.text("Firma Solicitante", 65, 270, { align: 'center' });
            doc.text("Gerencia de Finanzas", 145, 270, { align: 'center' });

            doc.save(`voucher-compra-${codigo}.pdf`);
        });
    };

    // 3. VACATION VOUCHER PDF GENERATION (vista 8.html)
    window.descargarVacacionesPDF = function(empleado, dias, fechaInicio, fechaFin, aprobador, estado) {
        checkJsPDF((jsPDFClass) => {
            const doc = new jsPDFClass({
                orientation: 'portrait',
                unit: 'mm',
                format: 'a4'
            });

            // BG
            doc.setFillColor(249, 249, 249);
            doc.rect(0, 0, 210, 297, 'F');
            doc.setDrawColor(11, 12, 12);
            doc.setLineWidth(0.5);
            doc.rect(8, 8, 194, 281);

            // Header Box
            drawNeoBrutalistBox(doc, jsPDFClass, 15, 15, 180, 28, [238, 238, 238], 2.5);
            doc.setFont("helvetica", "bold");
            doc.setFontSize(22);
            doc.setTextColor(11, 12, 12);
            doc.text("EnterpriseCore", 20, 27);
            doc.setFont("helvetica", "normal");
            doc.setFontSize(9);
            doc.setTextColor(94, 94, 94);
            doc.text("DEPARTAMENTO DE RECURSOS HUMANOS • TALENTO HUMANO", 20, 33);
            doc.text("CONSTANCIA OFICIAL DE DESCANSO APROBADO Y REGISTRADO", 20, 38);

            // Document ID Box
            drawNeoBrutalistBox(doc, jsPDFClass, 125, 20, 62, 18, [254, 249, 195], 1.5);
            doc.setFont("helvetica", "bold");
            doc.setFontSize(10);
            doc.text(`NÚMERO DE REGISTRO`, 128, 26);
            doc.setFontSize(12);
            doc.text(`REG-VAC-2026-${Math.floor(Math.random() * 9000 + 1000)}`, 128, 33);

            // Subtitle
            doc.setFont("helvetica", "bold");
            doc.setFontSize(14);
            doc.text("CERTIFICADO DE VACACIONES AUTORIZADAS", 15, 56);
            doc.setLineWidth(0.8);
            doc.line(15, 58, 120, 58);

            // Context Note in Box
            drawNeoBrutalistBox(doc, jsPDFClass, 15, 64, 180, 22, [254, 249, 195], 2);
            doc.setFont("helvetica", "normal");
            doc.setFontSize(10);
            doc.text("Se deja constancia oficial que la solicitud de descanso vacacional para el colaborador", 20, 71);
            doc.text("detallado a continuación ha sido validada administrativamente y cuenta con aprobación formal.", 20, 77);

            // Employee Details Info Block
            drawNeoBrutalistBox(doc, jsPDFClass, 15, 96, 180, 56, [255, 255, 255], 1.5);
            doc.setFont("helvetica", "bold");
            doc.setFontSize(10.5);
            doc.text("COLABORADOR:", 20, 107);
            doc.text("COMPAÑÍA:", 20, 115);
            doc.text("CANTIDAD DE DÍAS AUTORIZADOS:", 20, 123);
            doc.text("FECHA INICIO DEL DESCANSO:", 20, 131);
            doc.text("FECHA FIN DEL DESCANSO:", 20, 139);
            doc.text("APROBADO POR:", 20, 147);

            doc.setFont("helvetica", "normal");
            doc.text(empleado, 85, 107);
            doc.text("EnterpriseCore Software S.A.", 85, 115);
            doc.text(`${dias} Laborables`, 85, 123);
            doc.text(fechaInicio, 85, 131);
            doc.text(fechaFin, 85, 139);
            doc.text(aprobador, 85, 147);

            // Verification Seal Box
            drawNeoBrutalistBox(doc, jsPDFClass, 15, 168, 180, 25, [238, 238, 238], 1.5);
            doc.setFont("helvetica", "bold");
            doc.setFontSize(10);
            doc.text("REGISTRO EN PLANILLAS INTEGRADO", 20, 175);
            doc.setFont("helvetica", "normal");
            doc.setFontSize(8.5);
            doc.text("Estado Planilla: Sincronizado totalmente en ERP Talento Core.", 20, 181);
            doc.text("Los días solicitados han sido deducidos del saldo oficial del periodo actual.", 20, 187);

            // Signatures
            doc.line(35, 245, 85, 245);
            doc.line(125, 245, 175, 245);
            
            doc.setFontSize(9);
            doc.setFont("helvetica", "bold");
            doc.text(empleado, 60, 250, { align: 'center' });
            doc.text("Talento Humano (Firma y Sello)", 150, 250, { align: 'center' });
            
            doc.setFont("helvetica", "normal");
            doc.setFontSize(8);
            doc.text("Firma Colaborador", 60, 254, { align: 'center' });

            // Bottom decorative border
            drawNeoBrutalistBox(doc, jsPDFClass, 15, 264, 180, 10, [11, 12, 12], 0);
            doc.setFont("helvetica", "bold");
            doc.setFontSize(9.5);
            doc.setTextColor(255, 255, 255);
            doc.text("RECURSOS HUMANOS • ENTERPRISECORE TALENTO", 105, 270.5, { align: 'center' });

            doc.save(`constancia-vacaciones-${empleado.replace(/\s+/g, '-')}.pdf`);
        });
    };

})();
