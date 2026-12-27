/* ==========================================================================
   KopiKu8 Default Seed Data (Matches Google Sheet CMS tabs 1:1)
   Spreadsheet ID: 1zWThlBxvyeILhOcuOKR4IdZ1genQbv5AKjPziacgRrg
   ========================================================================== */

window.KOPIKU8_DEFAULT_SHEET_ID = '1zWThlBxvyeILhOcuOKR4IdZ1genQbv5AKjPziacgRrg';

window.KOPIKU8_DAYS = ['Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu', 'Ahad'];

window.KOPIKU8_DEFAULT_DATA = {
  Tetapan: [
    { kunci: 'namaJenama', nilai: 'KopiKu8', keterangan: 'Nama jenama utama' },
    { kunci: 'slogan', nilai: 'Tradisi Hainan, Dihidangkan Moden.', keterangan: 'Tagline utama hero' },
    { kunci: 'heroTajuk', nilai: 'Secawan kopi Hainan yang menyatukan setiap pagi.', keterangan: 'Tajuk besar bahagian hero' },
    { kunci: 'heroDeskripsi', nilai: 'Dipanggang segar setiap minggu di Johor menggunakan resipi keluarga 8-titik — dihidangkan dengan standard kafe moden di seluruh Malaysia.', keterangan: 'Teks sokongan hero' },
    { kunci: 'videoTajuk', nilai: 'Di Sebalik Panggang KopiKu8', keterangan: 'Tajuk seksyen video promosi' },
    { kunci: 'videoDeskripsi', nilai: 'Saksikan proses pemilihan bijian, pemanggangan arang perlahan dan teknik tuangan susu yang melahirkan rasa ikonik KopiKu8.', keterangan: 'Penerangan seksyen video' },
    { kunci: 'videoUrl', nilai: '', keterangan: 'URL video MP4 terus atau YouTube embed' },
    { kunci: 'videoPoster', nilai: 'assets/images/promo-poster.jpg', keterangan: 'Gambar muka depan video' },
    { kunci: 'emailHubungan', nilai: 'hello@kopiku8.my', keterangan: 'Emel rasmi syarikat' },
    { kunci: 'telefonHQ', nilai: '+603-2181 8800', keterangan: 'Nombor telefon ibu pejabat' },
    { kunci: 'alamatHQ', nilai: 'Menara KopiKu8, Jalan Ampang, 50450 Kuala Lumpur', keterangan: 'Alamat ibu pejabat' },
    { kunci: 'demoAdminEmail', nilai: 'admin@kopiku8.my', keterangan: 'Emel demo admin' },
    { kunci: 'sheetId', nilai: '1zWThlBxvyeILhOcuOKR4IdZ1genQbv5AKjPziacgRrg', keterangan: 'ID Google Sheet CMS rasmi' }
  ],
  Menu: [
    { id: 'm1', nama: 'Kopi Hainan Klasik 8', kategori: 'Kopi Panas', harga: 9.90, hargaPromo: 0, saiz: 'Regular 12oz', kalori: '140 kcal', penerangan: 'Panggang arang gaya Hainan dengan aroma kacang gelap dan buih crema lembut.', gambar: 'assets/images/menu-hot-kopi.jpg', badge: 'Paling Laris', tersedia: 'Ya', pilihan: 'Panas' },
    { id: 'm2', nama: 'Kopi O Kaw Tarik', kategori: 'Kopi Panas', harga: 7.90, hargaPromo: 6.50, saiz: 'Regular 12oz', kalori: '65 kcal', penerangan: 'Ekstrak kopi Robusta-Arabica tempatan tanpa susu, pekat dan harum.', gambar: 'assets/images/menu-hot-kopi.jpg', badge: 'Diskaun 18%', tersedia: 'Ya', pilihan: 'Panas' },
    { id: 'm3', nama: 'Kopi C Ais Signature', kategori: 'Kopi Ais', harga: 12.90, hargaPromo: 10.90, saiz: 'Large 16oz', kalori: '195 kcal', penerangan: 'Gabungan kopi Hainan sejuk pekat dan susu sejat berkrim di atas ais kristal.', gambar: 'assets/images/menu-iced-kopi.jpg', badge: 'Pilihan Barista', tersedia: 'Ya', pilihan: 'Ais' },
    { id: 'm4', nama: 'Gula Melaka Kopi Latte', kategori: 'Kopi Ais', harga: 14.90, hargaPromo: 0, saiz: 'Large 16oz', kalori: '230 kcal', penerangan: 'Kemanisan semula jadi sirap gula melaka asli dengan shot espresso berganda.', gambar: 'assets/images/menu-iced-kopi.jpg', badge: 'Baru', tersedia: 'Ya', pilihan: 'Panas / Ais' },
    { id: 'm5', nama: 'Cham Hainan Ais', kategori: 'Teh & Matcha', harga: 12.50, hargaPromo: 0, saiz: 'Large 16oz', kalori: '180 kcal', penerangan: 'Keseimbangan sempurna teh hitam Ceylon wangi dan kopi Hainan panggang.', gambar: 'assets/images/menu-cham.jpg', badge: 'Warisan', tersedia: 'Ya', pilihan: 'Panas / Ais' },
    { id: 'm6', nama: 'Uji Matcha Latte Ais', kategori: 'Teh & Matcha', harga: 15.90, hargaPromo: 12.90, saiz: 'Large 16oz', kalori: '175 kcal', penerangan: 'Serbuk matcha gred istiadat dari Uji, Kyoto bersama susu segar sejuk.', gambar: 'assets/images/menu-matcha.jpg', badge: 'Promo -19%', tersedia: 'Ya', pilihan: 'Panas / Ais' },
    { id: 'm7', nama: 'Mocha Frappe KopiKu8', kategori: 'Kopi Ais', harga: 16.90, hargaPromo: 0, saiz: 'Large 16oz', kalori: '340 kcal', penerangan: 'Kopi espresso, coklat Belgium gelap, ais kisar dan krim putar ringan.', gambar: 'assets/images/menu-frappe.jpg', badge: 'Kegemaran', tersedia: 'Ya', pilihan: 'Ais Kisar' },
    { id: 'm8', nama: 'Roti Bakar Kaya Pandan', kategori: 'Roti & Pastri', harga: 8.90, hargaPromo: 0, saiz: '2 Keping', kalori: '290 kcal', penerangan: 'Roti Hainan tebal bakar keemasan dengan kaya pandan asli dan mentega sejuk.', gambar: 'assets/images/menu-kaya-toast.jpg', badge: 'Padanan Kopi', tersedia: 'Ya', pilihan: 'Hangat' },
    { id: 'm9', nama: 'Croissant Mentega Badam', kategori: 'Roti & Pastri', harga: 11.90, hargaPromo: 9.90, saiz: '1 Keping', kalori: '310 kcal', penerangan: 'Pastri berlapis rangup dengan mentega Perancis dan kepingan badam panggang.', gambar: 'assets/images/menu-croissant.jpg', badge: 'Set Pagi', tersedia: 'Ya', pilihan: 'Hangat' },
    { id: 'm10', nama: 'Bijian KopiKu8 House Blend', kategori: 'Bijian Kopi', harga: 38.00, hargaPromo: 32.00, saiz: '250g', kalori: '-', penerangan: 'Campuran Arabica Brazil & Liberica Johor, panggang sederhana gelap.', gambar: 'assets/images/menu-beans.jpg', badge: 'Jimat RM6', tersedia: 'Ya', pilihan: 'Biji / Kisar' }
  ],
  Outlets: [
    { id: 'klcc', nama: 'KopiKu8 Flagship KLCC', bandar: 'Kuala Lumpur', negeri: 'WP Kuala Lumpur', alamat: 'Lot G-18, Suria Walk, Persiaran KLCC, 50088 Kuala Lumpur', telefon: '03-2181 8801', pengurus: 'Hafizah binti Roslan', ciri: 'Flagship · Roastery · Wi-Fi', status: 'Aktif' },
    { id: 'bangsar', nama: 'KopiKu8 Bangsar Village', bandar: 'Kuala Lumpur', negeri: 'WP Kuala Lumpur', alamat: 'Ground Floor, Jalan Telawi 1, Bangsar Baru, 59100 KL', telefon: '03-2287 8802', pengurus: 'Daniel Tan Wei Jie', ciri: 'Drive-Thru · Lounge · Wi-Fi', status: 'Aktif' },
    { id: 'penang', nama: 'KopiKu8 George Town Heritage', bandar: 'George Town', negeri: 'Pulau Pinang', alamat: '24 Lebuh Pantai, 10300 George Town, Pulau Pinang', telefon: '04-261 8803', pengurus: 'Lim Mei Ling', ciri: 'Heritage · Bakery · Terrace', status: 'Aktif' },
    { id: 'jb', nama: 'KopiKu8 City Square JB', bandar: 'Johor Bahru', negeri: 'Johor', alamat: 'Lot MF-09, Jalan Wong Ah Fook, 80000 Johor Bahru', telefon: '07-220 8804', pengurus: 'Arif bin Zulkifli', ciri: 'Kiosk Mall · Grab & Go', status: 'Aktif' },
    { id: 'kuching', nama: 'KopiKu8 Waterfront Kuching', bandar: 'Kuching', negeri: 'Sarawak', alamat: 'No. 88 Main Bazaar, 93000 Kuching, Sarawak', telefon: '082-248 805', pengurus: 'Dayang Nurul Iman', ciri: 'Lounge · River View · Wi-Fi', status: 'Aktif' }
  ],
  WaktuKerja: [
    { outletId: 'klcc', hari: 'Isnin', buka: '07:00', tutup: '22:30', status: 'Buka', nota: 'Waktu operasi biasa' },
    { outletId: 'klcc', hari: 'Selasa', buka: '07:00', tutup: '22:30', status: 'Buka', nota: 'Waktu operasi biasa' },
    { outletId: 'klcc', hari: 'Rabu', buka: '07:00', tutup: '22:30', status: 'Buka', nota: 'Waktu operasi biasa' },
    { outletId: 'klcc', hari: 'Khamis', buka: '07:00', tutup: '23:00', status: 'Buka', nota: 'Sesi malam akustik 20:00' },
    { outletId: 'klcc', hari: 'Jumaat', buka: '07:00', tutup: '23:30', status: 'Buka', nota: 'Lanjutan hujung minggu' },
    { outletId: 'klcc', hari: 'Sabtu', buka: '08:00', tutup: '23:30', status: 'Buka', nota: 'Sarapan Hainan sehingga 11:30' },
    { outletId: 'klcc', hari: 'Ahad', buka: '08:00', tutup: '22:00', status: 'Buka', nota: 'Waktu operasi biasa' },
    { outletId: 'bangsar', hari: 'Isnin', buka: '07:30', tutup: '22:00', status: 'Buka', nota: 'Waktu operasi biasa' },
    { outletId: 'bangsar', hari: 'Selasa', buka: '07:30', tutup: '22:00', status: 'Buka', nota: 'Waktu operasi biasa' },
    { outletId: 'bangsar', hari: 'Rabu', buka: '07:30', tutup: '22:00', status: 'Buka', nota: 'Waktu operasi biasa' },
    { outletId: 'bangsar', hari: 'Khamis', buka: '07:30', tutup: '22:30', status: 'Buka', nota: 'Waktu operasi biasa' },
    { outletId: 'bangsar', hari: 'Jumaat', buka: '07:30', tutup: '23:00', status: 'Buka', nota: 'Lanjutan hujung minggu' },
    { outletId: 'bangsar', hari: 'Sabtu', buka: '08:00', tutup: '23:00', status: 'Buka', nota: 'Waktu operasi biasa' },
    { outletId: 'bangsar', hari: 'Ahad', buka: '08:00', tutup: '22:00', status: 'Buka', nota: 'Waktu operasi biasa' },
    { outletId: 'penang', hari: 'Isnin', buka: '08:00', tutup: '21:30', status: 'Buka', nota: 'Waktu operasi biasa' },
    { outletId: 'penang', hari: 'Selasa', buka: '08:00', tutup: '21:30', status: 'Buka', nota: 'Penyelenggaraan mesin 21:30' },
    { outletId: 'penang', hari: 'Rabu', buka: '08:00', tutup: '21:30', status: 'Buka', nota: 'Waktu operasi biasa' },
    { outletId: 'penang', hari: 'Khamis', buka: '08:00', tutup: '22:00', status: 'Buka', nota: 'Waktu operasi biasa' },
    { outletId: 'penang', hari: 'Jumaat', buka: '08:00', tutup: '22:30', status: 'Buka', nota: 'Waktu operasi biasa' },
    { outletId: 'penang', hari: 'Sabtu', buka: '07:30', tutup: '22:30', status: 'Buka', nota: 'Pasar pagi kopi' },
    { outletId: 'penang', hari: 'Ahad', buka: '07:30', tutup: '21:30', status: 'Buka', nota: 'Waktu operasi biasa' },
    { outletId: 'jb', hari: 'Isnin', buka: '09:00', tutup: '22:00', status: 'Buka', nota: 'Mengikut waktu pusat beli-belah' },
    { outletId: 'jb', hari: 'Selasa', buka: '09:00', tutup: '22:00', status: 'Buka', nota: 'Mengikut waktu pusat beli-belah' },
    { outletId: 'jb', hari: 'Rabu', buka: '09:00', tutup: '22:00', status: 'Buka', nota: 'Mengikut waktu pusat beli-belah' },
    { outletId: 'jb', hari: 'Khamis', buka: '09:00', tutup: '22:00', status: 'Buka', nota: 'Mengikut waktu pusat beli-belah' },
    { outletId: 'jb', hari: 'Jumaat', buka: '09:00', tutup: '22:30', status: 'Buka', nota: 'Mengikut waktu pusat beli-belah' },
    { outletId: 'jb', hari: 'Sabtu', buka: '09:00', tutup: '22:30', status: 'Buka', nota: 'Mengikut waktu pusat beli-belah' },
    { outletId: 'jb', hari: 'Ahad', buka: '09:00', tutup: '22:00', status: 'Buka', nota: 'Mengikut waktu pusat beli-belah' },
    { outletId: 'kuching', hari: 'Isnin', buka: '07:30', tutup: '21:00', status: 'Buka', nota: 'Waktu operasi biasa' },
    { outletId: 'kuching', hari: 'Selasa', buka: '07:30', tutup: '21:00', status: 'Buka', nota: 'Waktu operasi biasa' },
    { outletId: 'kuching', hari: 'Rabu', buka: '07:30', tutup: '21:00', status: 'Buka', nota: 'Waktu operasi biasa' },
    { outletId: 'kuching', hari: 'Khamis', buka: '07:30', tutup: '21:30', status: 'Buka', nota: 'Waktu operasi biasa' },
    { outletId: 'kuching', hari: 'Jumaat', buka: '07:30', tutup: '22:00', status: 'Buka', nota: 'Waktu operasi biasa' },
    { outletId: 'kuching', hari: 'Sabtu', buka: '08:00', tutup: '22:00', status: 'Buka', nota: 'Pemandangan senja tepi sungai' },
    { outletId: 'kuching', hari: 'Ahad', buka: '08:00', tutup: '21:00', status: 'Buka', nota: 'Waktu operasi biasa' }
  ],
  Staf: [
    { id: 's1', outletId: 'klcc', nama: 'Hafizah binti Roslan', jawatan: 'Pengurus Outlet', shift: 'Pagi (07:00 - 15:30)', telefon: '012-301 8801', emel: 'hafizah@kopiku8.my', status: 'Aktif' },
    { id: 's2', outletId: 'klcc', nama: 'Muhammad Syafiq', jawatan: 'Ketua Barista', shift: 'Pagi (07:00 - 15:30)', telefon: '012-301 8812', emel: 'syafiq@kopiku8.my', status: 'Aktif' },
    { id: 's3', outletId: 'klcc', nama: 'Chloe Chong Jia Yi', jawatan: 'Penyelia Shift', shift: 'Petang (14:30 - 23:00)', telefon: '012-301 8819', emel: 'chloe.c@kopiku8.my', status: 'Aktif' },
    { id: 's4', outletId: 'klcc', nama: 'Pravin Kumar', jawatan: 'Barista Kanan', shift: 'Petang (14:30 - 23:00)', telefon: '012-301 8824', emel: 'pravin@kopiku8.my', status: 'Aktif' },
    { id: 's5', outletId: 'bangsar', nama: 'Daniel Tan Wei Jie', jawatan: 'Pengurus Outlet', shift: 'Pagi (07:30 - 16:00)', telefon: '016-402 8802', emel: 'daniel.t@kopiku8.my', status: 'Aktif' },
    { id: 's6', outletId: 'bangsar', nama: 'Nurul Aina binti Karim', jawatan: 'Barista & Latihan', shift: 'Petang (14:00 - 22:30)', telefon: '016-402 8815', emel: 'aina@kopiku8.my', status: 'Aktif' },
    { id: 's7', outletId: 'penang', nama: 'Lim Mei Ling', jawatan: 'Pengurus Outlet', shift: 'Pagi (08:00 - 16:30)', telefon: '017-503 8803', emel: 'meiling@kopiku8.my', status: 'Aktif' },
    { id: 's8', outletId: 'penang', nama: 'Farid bin Hassan', jawatan: 'Tukang Roti & Pastri', shift: 'Pagi (06:30 - 15:00)', telefon: '017-503 8820', emel: 'farid@kopiku8.my', status: 'Aktif' },
    { id: 's9', outletId: 'jb', nama: 'Arif bin Zulkifli', jawatan: 'Pengurus Outlet', shift: 'Pagi (09:00 - 17:30)', telefon: '019-604 8804', emel: 'arif.z@kopiku8.my', status: 'Aktif' },
    { id: 's10', outletId: 'jb', nama: 'Siti Khadijah', jawatan: 'Barista', shift: 'Petang (13:30 - 22:00)', telefon: '019-604 8828', emel: 'khadijah@kopiku8.my', status: 'Aktif' },
    { id: 's11', outletId: 'kuching', nama: 'Dayang Nurul Iman', jawatan: 'Pengurus Outlet', shift: 'Pagi (07:30 - 16:00)', telefon: '013-705 8805', emel: 'dayang@kopiku8.my', status: 'Aktif' },
    { id: 's12', outletId: 'kuching', nama: 'Joshua Anak Banting', jawatan: 'Barista Kanan', shift: 'Petang (13:00 - 21:30)', telefon: '013-705 8831', emel: 'joshua@kopiku8.my', status: 'Aktif' }
  ],
  CLevel: [
    { id: 'c1', nama: 'Datuk Seri Azman Hakim', jawatan: 'Ketua Pegawai Eksekutif (CEO)', jabatan: 'Pejabat Pengarah Urusan', tempoh: 'Sejak 2019', bio: 'Memacu peluasan KopiKu8 daripada satu kedai kopi Hainan keluarga kepada lebih 68 rangkaian di Malaysia dan Singapura.', emel: 'ceo@kopiku8.my', warnaAvatar: '#1e3932' },
    { id: 'c2', nama: 'Evelyn Goh Pei Shan', jawatan: 'Ketua Pegawai Kewangan (CFO)', jabatan: 'Kewangan & Hubungan Pelabur', tempoh: 'Sejak 2021', bio: 'Berpengalaman 18 tahun dalam pasaran modal ASEAN serta menerajui pelan penyenaraian dan pengurusan risiko kewangan.', emel: 'cfo@kopiku8.my', warnaAvatar: '#2c4c3e' },
    { id: 'c3', nama: 'Ir. Kamarul Arifin', jawatan: 'Ketua Pegawai Operasi (COO)', jabatan: 'Operasi & Rantaian Bekalan', tempoh: 'Sejak 2020', bio: 'Menyelia kilang pemanggangan bijian, jaminan kualiti halal serta standard latihan barista seluruh negara.', emel: 'coo@kopiku8.my', warnaAvatar: '#473729' },
    { id: 'c4', nama: 'Aisyah Sofea Rahman', jawatan: 'Ketua Pegawai Pemasaran (CMO)', jabatan: 'Jenama & Digital', tempoh: 'Sejak 2022', bio: 'Arkitek strategi penjenamaan semula KopiKu8, program keahlian digital dan kempen produk bermusim.', emel: 'cmo@kopiku8.my', warnaAvatar: '#0b4f3a' },
    { id: 'c5', nama: 'Rajesh Menon', jawatan: 'Ketua Pegawai Teknologi (CTO)', jabatan: 'Teknologi & Sistem CMS', tempoh: 'Sejak 2023', bio: 'Membina ekosistem pesanan mudah alih, integrasi Google Sheet CMS dan analitik inventori masa nyata.', emel: 'cto@kopiku8.my', warnaAvatar: '#263842' }
  ],
  BOD: [
    { id: 'b1', nama: 'Tan Sri Dr. Wong Chee Keong', jawatan: 'Pengerusi Bukan Eksekutif', kategori: 'Bukan Bebas', jawatankuasa: 'Jawatankuasa Pencalonan', tahunLantik: '2019', bio: 'Veteran sektor runcit dan hospitaliti serantau dengan lebih 30 tahun pengalaman tadbir urus korporat.', warnaAvatar: '#1e3932' },
    { id: 'b2', nama: 'Puan Sri Mariam binti Salleh', jawatan: 'Pengarah Bebas Kanan', kategori: 'Bebas', jawatankuasa: 'Pengerusi Jawatankuasa Audit', tahunLantik: '2020', bio: 'Bekas rakan kongsi firma perakaunan antarabangsa, pakar pematuhan kewangan dan kawalan dalaman.', warnaAvatar: '#3b4a42' },
    { id: 'b3', nama: 'Datuk Seri Azman Hakim', jawatan: 'Pengarah Urusan & CEO', kategori: 'Eksekutif', jawatankuasa: 'Jawatankuasa Kelestarian', tahunLantik: '2019', bio: 'Pengasas bersama dan peneraju strategi pertumbuhan jangka panjang serta francais KopiKu8.', warnaAvatar: '#0b4f3a' },
    { id: 'b4', nama: "Dato' Haris Iskandar", jawatan: 'Pengarah Bebas', kategori: 'Bebas', jawatankuasa: 'Jawatankuasa Ganjaran', tahunLantik: '2022', bio: 'Usahawan teknologi makanan yang menasihati strategi peluasan kiosk automatik dan eksport bijian kopi.', warnaAvatar: '#513f2e' },
    { id: 'b5', nama: 'Michelle Ong Mei Yi', jawatan: 'Pengarah Bukan Bebas', kategori: 'Wakil Pelabur', jawatankuasa: 'Jawatankuasa Pelaburan', tahunLantik: '2023', bio: 'Rakan pengurusan dana ekuiti swasta yang memberi fokus kepada jenama F&B lestari Asia Tenggara.', warnaAvatar: '#2f3d48' }
  ],
  Promo: [
    { id: 'p1', tajuk: 'Beli 1 Percuma 1 Pagi', subTajuk: 'Isnin hingga Khamis · 07:30 - 10:30', kod: 'KOPIPGI', diskaunTeks: '50%', jenisTemplate: 'Editorial Gelap', temaBg: '#1e3932', temaTeks: '#ffffff', tamatPada: '2027-03-31', penerangan: 'Nikmati secawan Kopi Hainan Klasik kedua secara percuma dengan setiap pembelian minuman ais besar.', gambar: 'assets/images/hero-kopi.jpg', aktif: 'Ya' },
    { id: 'p2', tajuk: 'Set Sarapan Hainan Lengkap', subTajuk: 'Kopi C Ais + Roti Bakar Kaya Pandan', kod: 'SETKAYA18', diskaunTeks: 'RM 18.00', jenisTemplate: 'Krim Klasik', temaBg: '#f2f0eb', temaTeks: '#1e3932', tamatPada: '2027-06-30', penerangan: 'Penjimatan sehingga RM 3.80 setiap pagi di semua cawangan KopiKu8 terpilih.', gambar: 'assets/images/menu-kaya-toast.jpg', aktif: 'Ya' },
    { id: 'p3', tajuk: 'Diskaun Ahli & Pelajar 20%', subTajuk: 'Tunjukkan kad pelajar atau aplikasi ahli', kod: 'KPKU20', diskaunTeks: '20% OFF', jenisTemplate: 'Emas Panggang', temaBg: '#cba258', temaTeks: '#1e1e1e', tamatPada: '2027-12-31', penerangan: 'Berlaku untuk semua minuman Matcha, Cham dan Mocha Frappe sepanjang hari bekerja.', gambar: 'assets/images/menu-matcha.jpg', aktif: 'Ya' },
    { id: 'p4', tajuk: 'Pek Bijian KopiKu8 Jimat', subTajuk: 'Panggang segar mingguan dari Johor', kod: 'ROAST6', diskaunTeks: 'RM 6 OFF', jenisTemplate: 'Hijau Zamrud', temaBg: '#006241', temaTeks: '#ffffff', tamatPada: '2027-04-30', penerangan: 'Bawa pulang rasa kafe terus ke rumah. Sah untuk pek 250g dan 500g dalam talian atau di kaunter.', gambar: 'assets/images/menu-beans.jpg', aktif: 'Ya' }
  ],
  Saham: [
    { kod: 'KPK8', nama: 'KopiKu8 Holdings Berhad', bursa: 'BURSA MY (Demo CMS)', hargaSemasa: 2.48, hargaTutupSebelum: 2.41, hargaBuka: 2.42, hargaBeli: 2.47, hargaJual: 2.49, tertinggiHari: 2.52, terendahHari: 2.40, volum: 1842500, modalPasaran: 'RM 620.0 Juta', peRatio: 18.4, dividenYield: '2.8%', mataWang: 'MYR', kemaskini: '2026-12-27 12:00 MYT' }
  ],
  SahamSejarah: [
    { tempoh: '1H', label: '09:00', harga: 2.42, volum: 210000 },
    { tempoh: '1H', label: '10:00', harga: 2.44, volum: 185000 },
    { tempoh: '1H', label: '11:00', harga: 2.41, volum: 142000 },
    { tempoh: '1H', label: '12:00', harga: 2.45, volum: 290000 },
    { tempoh: '1H', label: '14:30', harga: 2.47, volum: 315000 },
    { tempoh: '1H', label: '15:30', harga: 2.50, volum: 380500 },
    { tempoh: '1H', label: '16:30', harga: 2.48, volum: 320000 },
    { tempoh: '1M', label: 'Mgg 1', harga: 2.28, volum: 4120000 },
    { tempoh: '1M', label: 'Mgg 2', harga: 2.34, volum: 4850000 },
    { tempoh: '1M', label: 'Mgg 3', harga: 2.31, volum: 3980000 },
    { tempoh: '1M', label: 'Mgg 4', harga: 2.41, volum: 5120000 },
    { tempoh: '1M', label: 'Kini', harga: 2.48, volum: 6040000 },
    { tempoh: '3B', label: 'Okt', harga: 2.12, volum: 18400000 },
    { tempoh: '3B', label: 'Nov', harga: 2.26, volum: 21100000 },
    { tempoh: '3B', label: 'Dis', harga: 2.48, volum: 24500000 },
    { tempoh: '1T', label: 'Suku 1', harga: 1.82, volum: 52000000 },
    { tempoh: '1T', label: 'Suku 2', harga: 1.98, volum: 61000000 },
    { tempoh: '1T', label: 'Suku 3', harga: 2.16, volum: 68000000 },
    { tempoh: '1T', label: 'Suku 4', harga: 2.48, volum: 79000000 }
  ],
  Francais: [
    { id: 'f1', nama: 'KopiKu8 Express Cart', kategori: 'Gerai Kompak', hargaMula: 48000, keluasan: '60 - 100 kps', yuranFrancais: 'RM 15,000', royalti: '4%', anggaranROI: '10 - 14 Bulan', penerangan: 'Sesuai untuk lobi pejabat, kampus universiti, acara korporat dan lokasi trafik tinggi dengan kos operasi rendah.', ciriUtama: 'Mesin espresso komersial|Kaunter kayu oak & panel hijau|Latihan barista 2 minggu|Bekalan bijian terus dari kilang', gambar: 'assets/images/menu-hot-kopi.jpg', popular: 'Tidak' },
    { id: 'f2', nama: 'KopiKu8 Kiosk Mall', kategori: 'Kiosk', hargaMula: 128000, keluasan: '150 - 250 kps', yuranFrancais: 'RM 30,000', royalti: '5%', anggaranROI: '14 - 20 Bulan', penerangan: 'Konsep pulau moden yang terbukti di pusat beli-belah dan stesen transit dengan menu minuman & pastri terpilih.', ciriUtama: 'Reka bentuk kiosk turnkey|Sistem POS & Google Sheet CMS|Peralatan lengkap & peti pastri|Sokongan pelancaran pemasaran', gambar: 'assets/images/franchise-kiosk.jpg', popular: 'Ya' },
    { id: 'f3', nama: 'KopiKu8 Café Standard', kategori: 'Francais Kedai', hargaMula: 280000, keluasan: '800 - 1,400 kps', yuranFrancais: 'RM 55,000', royalti: '5%', anggaranROI: '18 - 26 Bulan', penerangan: 'Cawangan penuh lengkap ruang duduk selesa, bakeri roti Hainan panas dan pilihan minuman bermusim.', ciriUtama: 'Ruang 35 - 55 tempat duduk|Dapur bakar & penyimpanan sejuk|Audit lokasi & pelan arkitek|Bimbingan operasi bulanan', gambar: 'assets/images/franchise-flagship.jpg', popular: 'Tidak' },
    { id: 'f4', nama: 'KopiKu8 Flagship Roastery', kategori: 'Rakan Strategik', hargaMula: 580000, keluasan: '2,000 - 3,500 kps', yuranFrancais: 'RM 90,000', royalti: '6%', anggaranROI: '24 - 36 Bulan', penerangan: 'Pengalaman kopi premium berkonsepkan bilik panggang, bar eksperimen dan bilik mesyuarat komuniti.', ciriUtama: 'Stesen pour-over & roaster mini|Kawasan eksklusif dilindungi|Pasukan pengurusan pelancaran|Akses edisi bijian terhad', gambar: 'assets/images/franchise-flagship.jpg', popular: 'Tidak' }
  ]
};
