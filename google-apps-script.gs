// Tempel seluruh kode ini di Google Apps Script (Extensions > Apps Script) pada Google Sheet guru.
// Deploy > New deployment > Web app > Execute as: Me > Who has access: Anyone > Deploy. Salin URL Web App ke config.js.
var HEAD = ['Waktu','Nama','Kelas','Sekolah','Nilai','Predikat','Skor','Skor maks','PG','Benar/Salah','Uraian','Uraian belum dinilai'];
function doPost(e) {
  var d = JSON.parse(e.postData.contents);
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName('Hasil') || ss.insertSheet('Hasil');
  var head = HEAD.slice();
  for (var i = 1; i <= d.butir.length; i++) head.push('S' + i);
  head.push('Jawaban');
  if (sh.getLastRow() === 0) { sh.appendRow(head); sh.setFrozenRows(1); }
  var row = [d.waktu, d.nama, d.kelas, d.sekolah, d.nilai, d.predikat, d.skor, d.maks, d.pg, d.pgk, d.uraian, d.uraianBelum].concat(d.butir).concat([d.jawaban]);
  var data = sh.getDataRange().getValues(), found = 0;
  for (var r = 1; r < data.length; r++) {
    if (data[r][1] == d.nama && data[r][2] == d.kelas && data[r][3] == d.sekolah) { found = r + 1; break; }
  }
  if (found) sh.getRange(found, 1, 1, row.length).setValues([row]); else sh.appendRow(row);
  return ContentService.createTextOutput('ok');
}
