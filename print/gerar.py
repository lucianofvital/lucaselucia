from reportlab.graphics.barcode import qr
from reportlab.graphics import renderSVG, renderPDF
from reportlab.graphics.shapes import Drawing
from reportlab.pdfgen import canvas
from reportlab.lib.units import mm
from reportlab.lib.colors import HexColor
url='https://lucianofvital.github.io/lucaselucia/album.html'
def qr_image(size):
    drawing=Drawing(size,size)
    symbol=qr.QrCodeWidget(url,barLevel='M',barWidth=size,barHeight=size)
    drawing.add(symbol)
    return drawing
renderSVG.drawToFile(qr_image(210),'print/qr-album.svg')
for suffix,bleed in [('',0),('-sangria',3)]:
    path='print/qr-album'+suffix+'.pdf'
    pdf=canvas.Canvas(path,pagesize=((100+2*bleed)*mm,(150+2*bleed)*mm))
    pdf.setTitle('A festa pelo seu olhar · Lucas & Lucia')
    pdf.setFillColor(HexColor('#f5efe4'))
    pdf.rect(0,0,(100+2*bleed)*mm,(150+2*bleed)*mm,fill=1,stroke=0)
    pdf.translate(bleed*mm,bleed*mm)
    pdf.setStrokeColor(HexColor('#8d302e')); pdf.rect(6*mm,6*mm,88*mm,138*mm,fill=0)
    def line(y,text,size,font='Helvetica'):
        pdf.setFont(font,size);pdf.drawCentredString(50*mm,y*mm,text)
    pdf.setFillColor(HexColor('#8d302e'));line(128,'L & L',21,'Times-Italic')
    pdf.setFillColor(HexColor('#29231f'));line(111,'A festa pelo',29,'Times-Roman');line(99,'seu olhar.',29,'Times-Italic')
    line(89,'Aponte a câmera e envie suas fotos.',10)
    size=52*mm
    pdf.setFillColor(HexColor('#ffffff'));pdf.rect(24*mm,26*mm,size,size,fill=1,stroke=0)
    renderPDF.draw(qr_image(size),pdf,24*mm,26*mm)
    pdf.setFillColor(HexColor('#29231f'));line(20,'lucianofvital.github.io/lucaselucia/album.html',7.6)
    line(11,'LUCAS & LUCIA  ·  PROJETO CONCEITUAL',7,'Helvetica-Bold')
    pdf.showPage();pdf.save()
