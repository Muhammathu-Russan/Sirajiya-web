import React, { useState } from 'react';
import { Printer, Download, X, CheckCircle2, FileText, Receipt } from 'lucide-react';
import type { InvoiceRecord, LanguageCode } from '../logic/collegeRules';

interface InvoiceModalProps {
  invoice: InvoiceRecord;
  language: LanguageCode;
  onClose?: () => void;
  inline?: boolean;
}

const INVOICE_LABELS: Record<
  LanguageCode,
  {
    officialReceipt: string;
    collegeName: string;
    collegeAddress: string;
    invoiceNo: string;
    txnRef: string;
    date: string;
    payerName: string;
    studentId: string;
    nicOrPostal: string;
    programme: string;
    description: string;
    amount: string;
    status: string;
    a4Format: string;
    receiptFormat: string;
    printBtn: string;
    downloadBtn: string;
  }
> = {
  en: {
    officialReceipt: 'OFFICIAL FEE & CONTRIBUTION INVOICE',
    collegeName: 'SIRAJIYYA ARABIC COLLEGE',
    collegeAddress: 'No. 494, Siraj Nagar, Thampalakamam, 31314, Trincomalee, Sri Lanka • Tel: 075 888 8127',
    invoiceNo: 'Invoice Number',
    txnRef: 'Transaction Reference',
    date: 'Date Issued',
    payerName: 'Student / Contributor Name',
    studentId: 'Student ID',
    nicOrPostal: 'NIC / Postal ID',
    programme: 'Programme Section',
    description: 'Description',
    amount: 'Amount Settled (LKR)',
    status: 'Verification Status',
    a4Format: 'A4 Official Invoice',
    receiptFormat: 'Small Thermal Receipt (80mm)',
    printBtn: 'Print / Save PDF',
    downloadBtn: 'Download Invoice'
  },
  ta: {
    officialReceipt: 'அதிகாரப்பூர்வ கட்டண / சந்தா பற்றுச்சீட்டு',
    collegeName: 'ஸிராஜிய்யா அரபுக் கல்லூரி',
    collegeAddress: 'இல. 494, சிராஜ் நகர், தம்பலகாமம், 31314, திருகோணமலை, இலங்கை • தொலைபேசி: 075 888 8127',
    invoiceNo: 'பற்றுச்சீட்டு இலக்கம்',
    txnRef: 'பரிவர்த்தனை குறிப்பு எண்',
    date: 'திகதி',
    payerName: 'மாணவர் / சந்தாதாரர் பெயர்',
    studentId: 'மாணவர் அடையாள எண்',
    nicOrPostal: 'NIC / தபால் அடையாள எண்',
    programme: 'கல்விப் பிரிவு',
    description: 'விபரம்',
    amount: 'செலுத்தப்பட்ட தொகை (LKR)',
    status: 'நிலை',
    a4Format: 'A4 முழு பற்றுச்சீட்டு',
    receiptFormat: 'சிறிய பற்றுச்சீட்டு (80mm)',
    printBtn: 'அச்சிடுக / PDF சேமிக்க',
    downloadBtn: 'பற்றுச்சீட்டு பதிவிறக்கம்'
  },
  ar: {
    officialReceipt: 'إيصال رسمي لسداد الرسوم والمساهمات',
    collegeName: 'الكلية العربية السراجية',
    collegeAddress: 'رقم ٤٩٤، سراج نغار، تامبالاكامام، ٣١٣١٤، ترينكومالي، سريلانكا • هاتف: 075 888 8127',
    invoiceNo: 'رقم الفاتورة',
    txnRef: 'الرقم المرجعي للمعاملة',
    date: 'تاريخ الإصدار',
    payerName: 'اسم الطالب / المساهم',
    studentId: 'رقم الطالب',
    nicOrPostal: 'رقم الهوية الوطنية / البريدية',
    programme: 'القسم العلمي',
    description: 'البيان والتفاصيل',
    amount: 'المبلغ المسدد (روبية سريلانكية)',
    status: 'حالة التحقق',
    a4Format: 'حجم A4 الرسمي',
    receiptFormat: 'إيصال حراري صغير (80mm)',
    printBtn: 'طباعة / حفظ PDF',
    downloadBtn: 'تحميل الإيصال'
  }
};

export function InvoiceCard({ invoice, language, onClose, inline = false }: InvoiceModalProps) {
  const [paperSize, setPaperSize] = useState<'a4' | 'thermal'>('a4');
  const labels = INVOICE_LABELS[language] || INVOICE_LABELS.en;
  const isRtl = language === 'ar';

  const handleDownloadStandaloneHtml = () => {
    const htmlContent = `<!doctype html>
<html lang="${language}" dir="${isRtl ? 'rtl' : 'ltr'}">
<head>
<meta charset="utf-8" />
<title>${invoice.invoiceNumber} — Sirajiyya Arabic College</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; padding: 32px; color: #171917; background: #F7F5EF; }
  .sheet { max-width: ${paperSize === 'a4' ? '760px' : '340px'}; margin: 0 auto; background: #fff; padding: 28px; border: 2px solid #123C32; border-radius: 16px; }
  .header { text-align: center; border-bottom: 1px solid #ddd; padding-bottom: 16px; margin-bottom: 16px; }
  .row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px dashed #eee; font-size: 13px; }
  .total { background: #123C32; color: #F7F5EF; padding: 14px; border-radius: 10px; display: flex; justify-content: space-between; font-weight: bold; margin-top: 16px; }
  .blessing { text-align: center; margin-top: 18px; color: #123C32; font-weight: 600; font-size: 13px; }
</style>
</head>
<body>
  <div class="sheet">
    <div class="header">
      <img src="${window.location.origin}/assets/aistudio/logo_501c7ab4.png" alt="Sirajiyya Arabic College Logo" style="height:68px;width:auto;" />
      <h2 style="margin:8px 0 4px;color:#123C32;">${labels.collegeName}</h2>
      <div style="font-size:11px;color:#555;">MRCA/13/1/AC/135 • ${labels.collegeAddress} • info@sirajiyya-ac.lk</div>
      <div style="margin-top:8px;font-weight:bold;color:#B8A16A;font-size:12px;">${labels.officialReceipt}</div>
    </div>
    <div class="row"><span>${labels.invoiceNo}:</span><strong>${invoice.invoiceNumber}</strong></div>
    <div class="row"><span>${labels.txnRef}:</span><strong>${invoice.txnId}</strong></div>
    <div class="row"><span>${labels.date}:</span><strong>${invoice.date}</strong></div>
    <div class="row"><span>${labels.payerName}:</span><strong>${invoice.studentOrContributorName}</strong></div>
    ${invoice.studentId ? `<div class="row"><span>${labels.studentId}:</span><strong>${invoice.studentId}</strong></div>` : ''}
    <div class="row"><span>${labels.nicOrPostal}:</span><strong>${invoice.nicOrPostalId}</strong></div>
    ${invoice.programme ? `<div class="row"><span>${labels.programme}:</span><strong>${invoice.programme}</strong></div>` : ''}
    <div class="row"><span>${labels.description}:</span><strong>${invoice.description}</strong></div>
    <div class="row"><span>${labels.status}:</span><strong>${invoice.status}</strong></div>
    <div class="total"><span>${labels.amount}:</span><span>LKR ${invoice.amountLkr.toLocaleString()}.00</span></div>
    <div class="blessing">${invoice.thankYouMessage}</div>
  </div>
  <script>window.onload = () => window.print();</script>
</body>
</html>`;
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${invoice.invoiceNumber}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const content = (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="space-y-4"
    >
      {/* Format Switcher & Actions Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 bg-[#123C32]/5 dark:bg-white/5 p-3 rounded-2xl border border-[#123C32]/10">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPaperSize('a4')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
              paperSize === 'a4'
                ? 'bg-[#123C32] text-[#F7F5EF] shadow-sm'
                : 'text-[#123C32] dark:text-[#F7F5EF] hover:bg-black/5'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>{labels.a4Format}</span>
          </button>
          <button
            type="button"
            onClick={() => setPaperSize('thermal')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
              paperSize === 'thermal'
                ? 'bg-[#123C32] text-[#F7F5EF] shadow-sm'
                : 'text-[#123C32] dark:text-[#F7F5EF] hover:bg-black/5'
            }`}
          >
            <Receipt className="w-3.5 h-3.5" />
            <span>{labels.receiptFormat}</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="px-4 py-1.5 rounded-xl bg-[#123C32] hover:bg-[#1B4D3E] text-[#F7F5EF] text-xs font-semibold flex items-center gap-1.5 shadow-sm whitespace-nowrap shrink-0"
          >
            <Printer className="w-3.5 h-3.5 text-[#B8A16A]" />
            <span>{labels.printBtn}</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadStandaloneHtml}
            className="px-4 py-1.5 rounded-xl bg-white dark:bg-[#1A352D] border border-[#123C32]/20 text-[#123C32] dark:text-[#F7F5EF] text-xs font-semibold flex items-center gap-1.5 hover:bg-[#F7F5EF] whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5 text-[#B8A16A]" />
            <span>{labels.downloadBtn}</span>
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close invoice"
              className="p-1.5 rounded-xl hover:bg-black/10 text-[#171917] dark:text-[#F7F5EF]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Printable Invoice Sheet */}
      <div
        id="printable-invoice"
        className={`mx-auto bg-white text-[#171917] rounded-3xl border-2 border-[#B8A16A]/60 shadow-xl transition-all ${
          paperSize === 'a4' ? 'max-w-3xl p-8 sm:p-10' : 'max-w-sm p-6 text-xs'
        }`}
      >
        {/* Header with Official College Logo */}
        <div className="flex flex-col items-center text-center border-b border-black/10 pb-5">
          <img
            src="/assets/aistudio/logo_501c7ab4.png"
            alt="Sirajiyya Arabic College Official Logo"
            referrerPolicy="no-referrer"
            className={paperSize === 'a4' ? 'w-20 h-20 object-contain mb-2' : 'w-14 h-14 object-contain mb-2'}
          />
          <div className="text-[11px] font-mono uppercase tracking-widest text-[#B8A16A] font-bold">
            {labels.officialReceipt}
          </div>
          <h3 className={`font-serif font-bold text-[#123C32] mt-0.5 ${paperSize === 'a4' ? 'text-2xl' : 'text-lg'}`}>
            {labels.collegeName}
          </h3>
          <p className="text-[11px] text-black/65 mt-0.5">{labels.collegeAddress}</p>
          <p className="text-[10px] font-mono text-black/60 font-bold mt-0.5">
            Reg: MRCA/13/1/AC/135 • Email: info@sirajiyya-ac.lk
          </p>
        </div>

        {/* Invoice Metadata Grid */}
        <div
          className={`grid gap-4 my-5 text-xs ${
            paperSize === 'a4' ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
          }`}
        >
          <div className="p-3 rounded-xl bg-[#F7F5EF]/70 border border-black/5">
            <div className="text-black/50 text-[11px]">{labels.invoiceNo}</div>
            <div className="font-mono font-bold text-sm text-[#123C32]">{invoice.invoiceNumber}</div>
          </div>
          <div className="p-3 rounded-xl bg-[#F7F5EF]/70 border border-black/5">
            <div className="text-black/50 text-[11px]">{labels.txnRef}</div>
            <div className="font-mono font-bold text-sm text-[#123C32]">{invoice.txnId}</div>
          </div>
          <div className="p-3 rounded-xl bg-[#F7F5EF]/70 border border-black/5">
            <div className="text-black/50 text-[11px]">{labels.payerName}</div>
            <div className="font-bold text-sm text-[#123C32]">{invoice.studentOrContributorName}</div>
          </div>
          <div className="p-3 rounded-xl bg-[#F7F5EF]/70 border border-black/5">
            <div className="text-black/50 text-[11px]">{labels.nicOrPostal}</div>
            <div className="font-mono font-bold text-sm text-[#123C32]">{invoice.nicOrPostalId}</div>
          </div>
          {invoice.studentId && (
            <div className="p-3 rounded-xl bg-[#F7F5EF]/70 border border-black/5">
              <div className="text-black/50 text-[11px]">{labels.studentId}</div>
              <div className="font-mono font-bold text-sm text-[#123C32]">{invoice.studentId}</div>
            </div>
          )}
          {invoice.programme && (
            <div className="p-3 rounded-xl bg-[#F7F5EF]/70 border border-black/5">
              <div className="text-black/50 text-[11px]">{labels.programme}</div>
              <div className="font-bold text-sm text-[#123C32]">
                {invoice.programme === 'Hifl' ? 'Hifl (Hifz)' : 'Kitab (Shareeah)'}
              </div>
            </div>
          )}
          <div className="p-3 rounded-xl bg-[#F7F5EF]/70 border border-black/5">
            <div className="text-black/50 text-[11px]">{labels.date}</div>
            <div className="font-mono font-semibold text-[#171917]">{invoice.date}</div>
          </div>
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
            <div>
              <div className="text-emerald-800/70 text-[11px]">{labels.status}</div>
              <div className="font-bold text-emerald-900">{invoice.status}</div>
            </div>
            <CheckCircle2 className="w-5 h-5 text-emerald-700" />
          </div>
        </div>

        {/* Description & Amount Box */}
        <div className="p-4 rounded-2xl bg-[#F7F5EF] border border-black/10 space-y-3">
          <div className="flex justify-between items-start gap-4 text-xs border-b border-black/10 pb-3">
            <span className="text-black/60 font-medium">{labels.description}:</span>
            <span className="font-semibold text-[#123C32] text-right">{invoice.description}</span>
          </div>
          <div className="flex justify-between items-center pt-1">
            <span className="font-bold text-sm text-[#123C32]">{labels.amount}:</span>
            <span className="text-xl font-mono font-extrabold text-[#123C32]">
              LKR {invoice.amountLkr.toLocaleString()}.00
            </span>
          </div>
        </div>

        {/* Blessing & Thank You Message */}
        <div className="mt-6 pt-4 border-t border-black/10 text-center space-y-1">
          <p className="text-xs sm:text-sm font-serif font-bold text-[#123C32]">
            {invoice.thankYouMessage}
          </p>
          <p className="text-[11px] text-black/55">
            جزاكم الله خيراً • அல்லாஹ் உங்களுக்கு நற்கூலி வழங்குவானாக
          </p>
        </div>
      </div>
    </div>
  );

  if (inline) {
    return content;
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#F7F5EF] dark:bg-[#0F241D] rounded-3xl max-w-4xl w-full p-5 sm:p-7 shadow-2xl border border-[#B8A16A]/40 my-8">
        {content}
      </div>
    </div>
  );
}
