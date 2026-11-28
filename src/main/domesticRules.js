const https = require('https');

// Predefined verified Iranian domestic, banking, and public utility domains
const DEFAULT_DOMESTIC_SERVICES = [
  // Banking and Payment
  { name: 'شبکه شاپرک و درگاه‌های پرداخت', category: 'بانکی', domain: 'shaparak.ir' },
  { name: 'بانک ملت', category: 'بانکی', domain: '*.bankmellat.ir' },
  { name: 'بانک ملی ایران', category: 'بانکی', domain: '*.bmi.ir' },
  { name: 'بانک صادرات', category: 'بانکی', domain: '*.bsi.ir' },
  { name: 'بانک تجارت', category: 'بانکی', domain: '*.tejaratbank.ir' },
  { name: 'بانک سامان', category: 'بانکی', domain: '*.sb24.ir' },
  { name: 'بانک پاسارگاد', category: 'بانکی', domain: '*.bpi.ir' },
  { name: 'بانک رسالت', category: 'بانکی', domain: '*.rqbank.ir' },
  { name: 'بانک سپه', category: 'بانکی', domain: '*.banksepah.ir' },
  { name: 'بلوبانک (Blu Bank)', category: 'بانکی', domain: '*.blubank.com' },

  // Government & Utilities
  { name: 'درگاه ملی خدمات دولت هوشمند', category: 'دولتی', domain: 'my.gov.ir' },
  { name: 'سازمان امور مالیاتی', category: 'دولتی', domain: '*.tax.gov.ir' },
  { name: 'تأمین اجتماعی', category: 'دولتی', domain: '*.tamin.ir' },
  { name: 'پلیس +۱۰ / سخا', category: 'دولتی', domain: 'sakha.epolice.ir' },
  { name: 'سایت عدل‌ایران (قوه قضاییه)', category: 'دولتی', domain: '*.adliran.ir' },

  // Ride-hailing & E-commerce
  { name: 'اسنپ (Snapp)', category: 'خدماتی', domain: '*.snapp.ir' },
  { name: 'تپسی (Tapsi)', category: 'خدماتی', domain: '*.tapsi.ir' },
  { name: 'دیجی‌کالا (Digikala)', category: 'فروشگاهی', domain: '*.digikala.com' },
  { name: 'دیوار (Divar)', category: 'خدماتی', domain: '*.divar.ir' },
  { name: 'شیپور (Sheypoor)', category: 'خدماتی', domain: '*.sheypoor.com' },
  { name: 'ترب (Torob)', category: 'خدماتی', domain: '*.torob.com' },
  { name: 'ایمالز (Emalls)', category: 'خدماتی', domain: '*.emalls.ir' },

  // Media & Streaming
  { name: 'آپارات (Aparat)', category: 'رسانه و دانلود', domain: '*.aparat.com' },
  { name: 'تلوبیون (Telewebion)', category: 'رسانه و دانلود', domain: '*.telewebion.com' },
  { name: 'فیلیمو (Filimo)', category: 'رسانه و دانلود', domain: '*.filimo.com' },
  { name: 'نماوا (Namava)', category: 'رسانه و دانلود', domain: '*.namava.ir' },
  { name: 'کافه‌بازار (Cafe Bazaar)', category: 'نرم‌افزار', domain: '*.cafebazaar.ir' },
  { name: 'مایکت (Myket)', category: 'نرم‌افزار', domain: '*.myket.ir' }
];

async function fetchOnlineDomesticList(url = 'https://raw.githubusercontent.com/bootmortis/iran-hosted-domains/main/domains.txt') {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': 'v2rayN-Bypass-Companion' } }, (res) => {
      if (res.statusCode !== 200) {
        return reject(new Error(`Failed to download: Status ${res.statusCode}`));
      }

      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        const domains = data
          .split('\n')
          .map(d => d.trim())
          .filter(d => d && !d.startsWith('#'));
        resolve(domains);
      });
    }).on('error', err => reject(err));
  });
}

module.exports = {
  DEFAULT_DOMESTIC_SERVICES,
  fetchOnlineDomesticList
};
