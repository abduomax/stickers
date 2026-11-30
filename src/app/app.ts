import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';
import { RouterOutlet } from '@angular/router';
import jsPDF from 'jspdf';
import QRCode from 'qrcode';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  pdfPreviewUrl!: SafeResourceUrl;

  constructor(private sanitizer: DomSanitizer) { }

  protected readonly title = signal('sticker_macker');
  numbers: number[] = [];
  start: any;
  end: any;

  myForm = new FormGroup({
    from: new FormControl(''),
    to: new FormControl('')
  });
  async onSubmit() {
    const start = Number(this.myForm.value.from);
    const end = Number(this.myForm.value.to);

    const pdf = new jsPDF({
      unit: 'mm',
      format: 'a4'
    });

    // تحميل الصورة الأصلية
    const img = new Image();
    img.src = 'sticker2.png'; // ضع الصورة داخل public أو assets
    await new Promise(r => (img.onload = r));

    const pageWidth = pdf.internal.pageSize.getWidth();  // 210 mm
    const pageHeight = pdf.internal.pageSize.getHeight(); // 297 mm
    const margin = 5;
    const gapX = 5; // المسافة بين الاستيكرات أفقياً
    const gapY = 5; // المسافة بين الصفوف
    const perRow = 2; // 2 استيكرات في الصف
    const perCol = 5; // 5 صفوف في الصفحة

    // ارتفاع الاستيكر محسوب ليظهر 5 صفوف
    const stickerH = (pageHeight - 2 * margin - gapY * (perCol - 1)) / perCol;

    // عرض الاستيكر حسب نسبة الصورة الأصلية
    const stickerW = stickerH * (img.width / img.height);
    // حساب الإزاحة الأفقية لتوسيط الاستيكرات
    const totalRowWidth = perRow * stickerW + (perRow - 1) * gapX;
    const xOffset = (pageWidth - totalRowWidth) / 2;
    for (let i = start; i <= end; i++) {
      const col = (i - start) % perRow;
      const row = Math.floor((i - start) / perRow) % perCol;

      const x = xOffset + col * (stickerW + gapX); // استخدم xOffset لتوسيط
      const y = margin + row * (stickerH + gapY);

      // إضافة صورة الاستيكر
      pdf.addImage(img, 'PNG', x, y, stickerW, stickerH);

      // إضافة QR
      const qr = await QRCode.toDataURL(i.toString());
      pdf.addImage(qr, 'PNG', x + stickerW * 0.003, y + stickerH * 0.20, stickerW * 0.33, stickerH * 0.55);

      // إضافة الرقم
      pdf.setFontSize(stickerH * 0.3);
      pdf.setFont('tajawal', 'bold'); // يجب إضافة الخط مسبقًا
      pdf.text(i.toString(), x + stickerW * 0.6, y + stickerH * 0.765);

      // صفحة جديدة بعد كل 10 استيكرات
      if ((i - start + 1) % (perRow * perCol) === 0) {
        pdf.addPage();
      }
    }

    // إنشاء معاينة
    const blob = pdf.output('blob');
    this.pdfPreviewUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
      URL.createObjectURL(blob)
    );
    // pdf.save('stickers.pdf');
  }
}

//   this.start = this.myForm.value.from;
//   this.end = this.myForm.value.to;
//   if (this.start > this.end) {
//     alert("Start number should be less than end number");
//     return;
//   }
//   for (let i = this.start; i <= this.end; i++) {
//     this.numbers.push(i)
//   }
//   console.log(this.numbers);
// }



