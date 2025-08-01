const PDFDocument = require('pdfkit');
const moment = require('moment');
const db = require('../models');

exports.generateMonthlyReport = async (req, res) => {
  try {
    const { employeeId, month, year } = req.query;

    if (!employeeId || !month || !year) {
      return res.status(400).json({ message: 'Missing required parameters (employeeId, month, year)' });
    }

    const employee = await db.User.findByPk(employeeId);
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    const startDate = moment(`${year}-${month}-01`).startOf('month').format('YYYY-MM-DD');
    const endDate = moment(startDate).endOf('month').format('YYYY-MM-DD');

    const records = await db.Attendance.findAll({
      where: {
        userId: employeeId,
        date: {
          [db.Sequelize.Op.between]: [startDate, endDate],
        },
      },
      order: [['date', 'ASC']],
    });
    // console.log(records,'records');
    

    const doc = new PDFDocument({ margin: 50, size: 'A4' });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename=attendance-${employee.username}-${month}-${year}.pdf`);
    doc.pipe(res);

    // === Header ===
    doc.rect(0, 0, doc.page.width, 60).fill('#2980b9');
    doc
      .fillColor('#fff')
      .fontSize(20)
      .text('Monthly Attendance Report', 50, 20, { align: 'center' })
      .moveDown(3);

    // === Employee Info ===
    doc
      .fillColor('black')
      .fontSize(12)
      .text(`Employee: ${employee.username}`)
      .text(`Month: ${moment(startDate).format('MMMM YYYY')}`)
      .moveDown();

    // === Table Headings ===
    const tableTop = doc.y;
    const colWidths = { date: 80, in: 100, out: 100, total: 100 };
    const startX = 50;

    const drawRow = (y, data, isHeader = false, fillColor = null) => {
      if (fillColor) {
        doc.rect(startX - 5, y - 2, 450, 20).fill(fillColor);
        doc.fillColor('black');
      }

      doc
        .fontSize(12)
        .font(isHeader ? 'Helvetica-Bold' : 'Helvetica')
        .fillColor('black')
        .text(data.date, startX, y)
        .text(data.clockIn, startX + colWidths.date, y)
        .text(data.clockOut, startX + colWidths.date + colWidths.in, y)
        .text(data.total, startX + colWidths.date + colWidths.in + colWidths.out, y);
    };

    // Header row
    drawRow(doc.y, {
      date: 'Date',
      clockIn: 'Clock In',
      clockOut: 'Clock Out',
      total: 'Total Time',
    }, true, '#ecf0f1');
    doc.moveDown(0.5);

    // Attendance rows
    records.forEach((rec, index) => {
      const y = doc.y;
      const clockIn = rec.clockIn || '-';
      const clockOut = rec.clockOut || '-';

      let total = '-';
      if (rec.clockIn && rec.clockOut) {
        const diff = moment(rec.clockOut, 'HH:mm:ss').diff(moment(rec.clockIn, 'HH:mm:ss'), 'minutes');
        const hours = Math.floor(diff / 60);
        const mins = diff % 60;
        total = `${hours}h ${mins}m`;
      }

      drawRow(y, {
        date: moment(rec.date).format('YYYY-MM-DD'),
        clockIn,
        clockOut,
        total,
      }, false, index % 2 === 0 ? '#f8f9fa' : null);

      doc.moveDown(0.5);
    });

    // Footer
    doc.moveDown(2);
    doc.fontSize(10).fillColor('gray')
      .text(`Generated on ${moment().format('YYYY-MM-DD HH:mm')}`, { align: 'center' });

    doc.end();
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to generate report' });
  }
};

