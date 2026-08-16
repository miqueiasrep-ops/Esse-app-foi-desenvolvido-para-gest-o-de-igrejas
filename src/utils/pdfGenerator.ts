import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Contribution, ChurchInfo, Member, WorshipSchedule, CashFlowItem } from '../types';

/**
 * Generates a formatted PDF sheet containing PIX receipts and contributions log
 */
export function generatePixReceiptsSheetPdf(
  contributions: Contribution[],
  churchInfo: ChurchInfo,
  title: string = 'FOLHA DE COMPROVANTES DE DÍZIMOS E OFERTAS (PIX)'
) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();

  // Header Banner
  doc.setFillColor(30, 58, 138); // Deep Navy Blue
  doc.rect(0, 0, pageWidth, 32, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(churchInfo.name.toUpperCase(), 14, 15);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`${churchInfo.address} | CNPJ: ${churchInfo.cnpj}`, 14, 22);
  doc.text(`Pastor Resp.: ${churchInfo.pastor} | Chave PIX: ${churchInfo.pixKey} (${churchInfo.pixKeyType})`, 14, 27);

  // Document Title
  doc.setTextColor(30, 41, 59);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(title, 14, 42);

  const currentDate = new Date().toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text(`Relatório gerado em: ${currentDate}`, 14, 48);

  // Summary Cards
  const totalPixAmount = contributions.reduce((sum, c) => sum + c.amount, 0);
  const totalDizimos = contributions.filter(c => c.type === 'Dízimo').reduce((sum, c) => sum + c.amount, 0);
  const totalOfertas = contributions.filter(c => c.type !== 'Dízimo').reduce((sum, c) => sum + c.amount, 0);

  // Summary box
  doc.setFillColor(241, 245, 249);
  doc.roundedRect(14, 52, pageWidth - 28, 20, 3, 3, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(30, 41, 59);
  doc.text(`Total Lançamentos: ${contributions.length}`, 20, 62);
  doc.text(`Dízimos PIX: R$ ${totalDizimos.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 75, 62);
  doc.text(`Ofertas PIX: R$ ${totalOfertas.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 130, 62);
  
  doc.setFontSize(11);
  doc.setTextColor(16, 185, 129); // Green
  doc.text(`TOTAL GERAL: R$ ${totalPixAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 20, 68);

  // Table of Contributions
  const tableData = contributions.map((c, index) => [
    (index + 1).toString(),
    c.date.split('-').reverse().join('/'),
    c.memberName,
    c.type,
    c.paymentMethod,
    c.referenceMonth || '-',
    `R$ ${c.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
    c.receiptFileName ? 'Anexado' : 'Simulado/Conf'
  ]);

  autoTable(doc, {
    startY: 77,
    head: [['#', 'Data', 'Membro / Contribuinte', 'Tipo', 'Forma', 'Ref.', 'Valor (R$)', 'Comprovante']],
    body: tableData,
    theme: 'grid',
    headStyles: {
      fillColor: [30, 58, 138],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 9,
    },
    bodyStyles: {
      fontSize: 8,
      textColor: [51, 65, 85],
    },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 22, halign: 'center' },
      2: { cellWidth: 50 },
      3: { cellWidth: 30 },
      4: { cellWidth: 20, halign: 'center' },
      5: { cellWidth: 18, halign: 'center' },
      6: { cellWidth: 28, halign: 'right', fontStyle: 'bold' },
      7: { cellWidth: 25, halign: 'center' }
    },
  });

  let currentY = (doc as any).lastAutoTable.finalY + 10;

  // Add Receipt Vouchers Layout
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(30, 41, 59);
  doc.text('COMPROVANTES INDIVIDUAIS DE AUTENTICAÇÃO PIX', 14, currentY);
  currentY += 6;

  contributions.forEach((c) => {
    // Check page break space
    if (currentY + 38 > 275) {
      doc.addPage();
      currentY = 20;
    }

    // Receipt Box
    doc.setDrawColor(203, 213, 225);
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(14, currentY, pageWidth - 28, 32, 2, 2, 'FD');

    // Left Accent bar
    doc.setFillColor(37, 99, 235);
    doc.rect(14, currentY, 4, 32, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    doc.text(`COMPROVANTE DE RECBTO - ${c.type.toUpperCase()}`, 22, currentY + 7);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    doc.text(`Contribuinte: ${c.memberName}`, 22, currentY + 13);
    doc.text(`Data do Lançamento: ${c.date.split('-').reverse().join('/')}`, 22, currentY + 18);
    doc.text(`Forma de Pagamento: ${c.paymentMethod} | Mês Ref: ${c.referenceMonth || 'Atual'}`, 22, currentY + 23);
    doc.text(`Arquivo de Comprovante: ${c.receiptFileName || 'Autenticado no sistema de gestão'}`, 22, currentY + 28);

    // Right Side Amount Badge
    doc.setFillColor(220, 252, 231);
    doc.roundedRect(pageWidth - 70, currentY + 6, 52, 20, 2, 2, 'F');
    doc.setTextColor(22, 101, 52);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text(`R$ ${c.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, pageWidth - 44, currentY + 18, { align: 'center' });

    currentY += 36;
  });

  // Footer Signatures
  if (currentY + 30 > 275) {
    doc.addPage();
    currentY = 20;
  } else {
    currentY += 10;
  }

  doc.setDrawColor(148, 163, 184);
  doc.line(20, currentY + 15, 90, currentY + 15);
  doc.line(110, currentY + 15, 180, currentY + 15);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('Tesouraria EKKLESIA', 55, currentY + 20, { align: 'center' });
  doc.text('Pastor Presidente / Conselho Fiscal', 145, currentY + 20, { align: 'center' });

  // Save PDF
  doc.save(`Comprovantes_PIX_${new Date().toISOString().slice(0, 10)}.pdf`);
}

/**
 * Generates Member Roster / Roll PDF
 */
export function generateMembersReportPdf(members: Member[], churchInfo: ChurchInfo) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  doc.setFillColor(30, 58, 138);
  doc.rect(0, 0, pageWidth, 28, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text(churchInfo.name, 14, 14);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('RELATÓRIO DE MEMBRESIA E OBRADORES', 14, 21);

  const tableData = members.map((m, i) => [
    (i + 1).toString(),
    m.name,
    m.role,
    m.status,
    m.phone,
    m.email || '-',
    m.baptismDate ? m.baptismDate.split('-').reverse().join('/') : 'Não batizado'
  ]);

  autoTable(doc, {
    startY: 34,
    head: [['#', 'Nome Completo', 'Cargo/Função', 'Status', 'Telefone', 'E-mail', 'Batismo']],
    body: tableData,
    theme: 'striped',
    headStyles: { fillColor: [30, 58, 138], fontSize: 9 },
    bodyStyles: { fontSize: 8 }
  });

  doc.save(`Rol_Membros_${new Date().toISOString().slice(0, 10)}.pdf`);
}

/**
 * Generates Worship Schedule PDF
 */
export function generateSchedulesReportPdf(schedules: WorshipSchedule[], churchInfo: ChurchInfo) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  doc.setFillColor(30, 58, 138);
  doc.rect(0, 0, pageWidth, 28, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text(churchInfo.name, 14, 14);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('ESCALA DE CULTOS E MINISTÉRIOS', 14, 21);

  const tableData = schedules.map((s) => [
    `${s.date.split('-').reverse().join('/')}\n${s.time}`,
    s.serviceName,
    s.directorName || 'N/I',
    s.preacherName || 'N/I',
    s.worshipLeaderName || 'N/I',
    s.receptionTeamName || 'N/I'
  ]);

  autoTable(doc, {
    startY: 34,
    head: [['Data / Hora', 'Culto', 'Dirigente', 'Preletor', 'Louvor', 'Recepção']],
    body: tableData,
    theme: 'grid',
    headStyles: { fillColor: [30, 58, 138], fontSize: 9 },
    bodyStyles: { fontSize: 8 }
  });

  doc.save(`Escala_Cultos_${new Date().toISOString().slice(0, 10)}.pdf`);
}
