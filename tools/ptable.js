(TT => {
  // Full periodic table, elements 1–118. Data from a public periodic-table dataset; masses rounded to 3 dp.
  // [Z, symbol, name, Ar, class, column, row, electron configuration]
  const PT = [
  [1,'H','Hydrogen','1.008','non',1,1,'1s1','gas'],
  [2,'He','Helium','4.003','nob',18,1,'1s2','gas'],
  [3,'Li','Lithium','6.94','alk',1,2,'1s2 2s1','solid'],
  [4,'Be','Beryllium','9.012','alke',2,2,'1s2 2s2','solid'],
  [5,'B','Boron','10.81','mtd',13,2,'1s2 2s2 2p1','solid'],
  [6,'C','Carbon','12.011','non',14,2,'1s2 2s2 2p2','solid'],
  [7,'N','Nitrogen','14.007','non',15,2,'1s2 2s2 2p3','gas'],
  [8,'O','Oxygen','15.999','non',16,2,'1s2 2s2 2p4','gas'],
  [9,'F','Fluorine','18.998','non',17,2,'1s2 2s2 2p5','gas'],
  [10,'Ne','Neon','20.18','nob',18,2,'1s2 2s2 2p6','gas'],
  [11,'Na','Sodium','22.99','alk',1,3,'1s2 2s2 2p6 3s1','solid'],
  [12,'Mg','Magnesium','24.305','alke',2,3,'1s2 2s2 2p6 3s2','solid'],
  [13,'Al','Aluminium','26.982','tra',13,3,'1s2 2s2 2p6 3s2 3p1','solid'],
  [14,'Si','Silicon','28.085','mtd',14,3,'1s2 2s2 2p6 3s2 3p2','solid'],
  [15,'P','Phosphorus','30.974','non',15,3,'1s2 2s2 2p6 3s2 3p3','solid'],
  [16,'S','Sulfur','32.06','non',16,3,'1s2 2s2 2p6 3s2 3p4','solid'],
  [17,'Cl','Chlorine','35.45','non',17,3,'1s2 2s2 2p6 3s2 3p5','gas'],
  [18,'Ar','Argon','39.948','nob',18,3,'1s2 2s2 2p6 3s2 3p6','gas'],
  [19,'K','Potassium','39.098','alk',1,4,'1s2 2s2 2p6 3s2 3p6 4s1','solid'],
  [20,'Ca','Calcium','40.078','alke',2,4,'1s2 2s2 2p6 3s2 3p6 4s2','solid'],
  [21,'Sc','Scandium','44.956','tra',3,4,'1s2 2s2 2p6 3s2 3p6 4s2 3d1','solid'],
  [22,'Ti','Titanium','47.867','tra',4,4,'1s2 2s2 2p6 3s2 3p6 4s2 3d2','solid'],
  [23,'V','Vanadium','50.942','tra',5,4,'1s2 2s2 2p6 3s2 3p6 4s2 3d3','solid'],
  [24,'Cr','Chromium','51.996','tra',6,4,'1s2 2s2 2p6 3s2 3p6 4s1 3d5','solid'],
  [25,'Mn','Manganese','54.938','tra',7,4,'1s2 2s2 2p6 3s2 3p6 4s2 3d5','solid'],
  [26,'Fe','Iron','55.845','tra',8,4,'1s2 2s2 2p6 3s2 3p6 4s2 3d6','solid'],
  [27,'Co','Cobalt','58.933','tra',9,4,'1s2 2s2 2p6 3s2 3p6 4s2 3d7','solid'],
  [28,'Ni','Nickel','58.693','tra',10,4,'1s2 2s2 2p6 3s2 3p6 4s2 3d8','solid'],
  [29,'Cu','Copper','63.546','tra',11,4,'1s2 2s2 2p6 3s2 3p6 4s1 3d10','solid'],
  [30,'Zn','Zinc','65.382','tra',12,4,'1s2 2s2 2p6 3s2 3p6 4s2 3d10','solid'],
  [31,'Ga','Gallium','69.723','tra',13,4,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p1','solid'],
  [32,'Ge','Germanium','72.631','mtd',14,4,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p2','solid'],
  [33,'As','Arsenic','74.922','mtd',15,4,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p3','solid'],
  [34,'Se','Selenium','78.972','non',16,4,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p4','solid'],
  [35,'Br','Bromine','79.904','non',17,4,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p5','liquid'],
  [36,'Kr','Krypton','83.798','nob',18,4,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6','gas'],
  [37,'Rb','Rubidium','85.468','alk',1,5,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s1','solid'],
  [38,'Sr','Strontium','87.621','alke',2,5,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2','solid'],
  [39,'Y','Yttrium','88.906','tra',3,5,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d1','solid'],
  [40,'Zr','Zirconium','91.224','tra',4,5,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d2','solid'],
  [41,'Nb','Niobium','92.906','tra',5,5,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s1 4d4','solid'],
  [42,'Mo','Molybdenum','95.951','tra',6,5,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s1 4d5','solid'],
  [43,'Tc','Technetium','98','tra',7,5,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d5','solid'],
  [44,'Ru','Ruthenium','101.072','tra',8,5,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s1 4d7','solid'],
  [45,'Rh','Rhodium','102.906','tra',9,5,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s1 4d8','solid'],
  [46,'Pd','Palladium','106.421','tra',10,5,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 4d10','solid'],
  [47,'Ag','Silver','107.868','tra',11,5,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s1 4d10','solid'],
  [48,'Cd','Cadmium','112.414','tra',12,5,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10','solid'],
  [49,'In','Indium','114.818','tra',13,5,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p1','solid'],
  [50,'Sn','Tin','118.711','tra',14,5,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p2','solid'],
  [51,'Sb','Antimony','121.76','mtd',15,5,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p3','solid'],
  [52,'Te','Tellurium','127.603','mtd',16,5,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p4','solid'],
  [53,'I','Iodine','126.904','non',17,5,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p5','solid'],
  [54,'Xe','Xenon','131.294','nob',18,5,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6','gas'],
  [55,'Cs','Cesium','132.905','alk',1,6,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s1','solid'],
  [56,'Ba','Barium','137.328','alke',2,6,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2','solid'],
  [57,'La','Lanthanum','138.905','lan',3,9,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 5d1','solid'],
  [58,'Ce','Cerium','140.116','lan',4,9,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 5d1 4f1','solid'],
  [59,'Pr','Praseodymium','140.908','lan',5,9,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f3','solid'],
  [60,'Nd','Neodymium','144.242','lan',6,9,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f4','solid'],
  [61,'Pm','Promethium','145','lan',7,9,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f5','solid'],
  [62,'Sm','Samarium','150.362','lan',8,9,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f6','solid'],
  [63,'Eu','Europium','151.964','lan',9,9,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f7','solid'],
  [64,'Gd','Gadolinium','157.253','lan',10,9,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f7 5d1','solid'],
  [65,'Tb','Terbium','158.925','lan',11,9,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f9','solid'],
  [66,'Dy','Dysprosium','162.5','lan',12,9,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f10','solid'],
  [67,'Ho','Holmium','164.93','lan',13,9,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f11','solid'],
  [68,'Er','Erbium','167.259','lan',14,9,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f12','solid'],
  [69,'Tm','Thulium','168.934','lan',15,9,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f13','solid'],
  [70,'Yb','Ytterbium','173.045','lan',16,9,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14','solid'],
  [71,'Lu','Lutetium','174.967','lan',17,9,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d1','solid'],
  [72,'Hf','Hafnium','178.492','tra',4,6,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d2','solid'],
  [73,'Ta','Tantalum','180.948','tra',5,6,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d3','solid'],
  [74,'W','Tungsten','183.841','tra',6,6,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d4','solid'],
  [75,'Re','Rhenium','186.207','tra',7,6,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d5','solid'],
  [76,'Os','Osmium','190.233','tra',8,6,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d6','solid'],
  [77,'Ir','Iridium','192.217','tra',9,6,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d7','solid'],
  [78,'Pt','Platinum','195.085','tra',10,6,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s1 4f14 5d9','solid'],
  [79,'Au','Gold','196.967','tra',11,6,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s1 4f14 5d10','solid'],
  [80,'Hg','Mercury','200.592','tra',12,6,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10','liquid'],
  [81,'Tl','Thallium','204.38','tra',13,6,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p1','solid'],
  [82,'Pb','Lead','207.21','tra',14,6,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p2','solid'],
  [83,'Bi','Bismuth','208.98','tra',15,6,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p3','solid'],
  [84,'Po','Polonium','209','tra',16,6,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p4','solid'],
  [85,'At','Astatine','210','mtd',17,6,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p5','solid'],
  [86,'Rn','Radon','222','nob',18,6,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6','gas'],
  [87,'Fr','Francium','223','alk',1,7,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s1','solid'],
  [88,'Ra','Radium','226','alke',2,7,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2','solid'],
  [89,'Ac','Actinium','227','act',3,10,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 6d1','solid'],
  [90,'Th','Thorium','232.038','act',4,10,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 6d2','solid'],
  [91,'Pa','Protactinium','231.036','act',5,10,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f2 6d1','solid'],
  [92,'U','Uranium','238.029','act',6,10,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f3 6d1','solid'],
  [93,'Np','Neptunium','237','act',7,10,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f4 6d1','solid'],
  [94,'Pu','Plutonium','244','act',8,10,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f6','solid'],
  [95,'Am','Americium','243','act',9,10,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f7','solid'],
  [96,'Cm','Curium','247','act',10,10,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f7 6d1','solid'],
  [97,'Bk','Berkelium','247','act',11,10,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f9','solid'],
  [98,'Cf','Californium','251','act',12,10,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f10','solid'],
  [99,'Es','Einsteinium','252','act',13,10,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f11','solid'],
  [100,'Fm','Fermium','257','act',14,10,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f12','unknown'],
  [101,'Md','Mendelevium','258','act',15,10,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f13','unknown'],
  [102,'No','Nobelium','259','act',16,10,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f14','unknown'],
  [103,'Lr','Lawrencium','266','act',17,10,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f14 7p1','unknown'],
  [104,'Rf','Rutherfordium','267','tra',4,7,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f14 6d2','solid'],
  [105,'Db','Dubnium','268','tra',5,7,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f14 6d3','unknown'],
  [106,'Sg','Seaborgium','269','tra',6,7,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f14 6d4','unknown'],
  [107,'Bh','Bohrium','270','tra',7,7,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f14 6d5','unknown'],
  [108,'Hs','Hassium','269','tra',8,7,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f14 6d6','unknown'],
  [109,'Mt','Meitnerium','278','tra',9,7,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f14 6d7','unknown'],
  [110,'Ds','Darmstadtium','281','tra',10,7,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f14 6d8','unknown'],
  [111,'Rg','Roentgenium','282','tra',11,7,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f14 6d9','unknown'],
  [112,'Cn','Copernicium','285','tra',12,7,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f14 6d10','liquid'],
  [113,'Nh','Nihonium','286','tra',13,7,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f14 6d10 7p1','solid'],
  [114,'Fl','Flerovium','289','tra',14,7,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f14 6d10 7p2','solid'],
  [115,'Mc','Moscovium','289','tra',15,7,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f14 6d10 7p3','solid'],
  [116,'Lv','Livermorium','293','tra',16,7,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f14 6d10 7p4','solid'],
  [117,'Ts','Tennessine','294','mtd',17,7,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f14 6d10 7p5','solid'],
  [118,'Og','Oganesson','294','nob',18,7,'1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6 7s2 5f14 6d10 7p6','unknown'],
  ];
  const CLASSES = { alk: 'Alkali metal', alke: 'Alkaline earth metal', tra: 'Transition metal', pos: 'Post-transition metal', mtd: 'Metalloid', non: 'Nonmetal', hal: 'Halogen', nob: 'Noble gas', lan: 'Lanthanide', act: 'Actinide', unk: 'Unknown' };
  const COL = { alk: '#ff8a80', alke: '#ffc04d', tra: '#ffb3c6', pos: '#d6f58a', mtd: '#9be8b0', non: '#fff48a', hal: '#fff48a', nob: '#7fb4ff', lan: '#ffe38a', act: '#ffa6c9', unk: '#dddddd' };
  // Lanthanides (57–71) and actinides (89–103) sit in their own rows, as in most printed tables.
  const place = e => {
    const z = e[0];
    if (z >= 57 && z <= 71) return { col: z - 54, row: 9 };
    if (z >= 89 && z <= 103) return { col: z - 86, row: 10 };
    return { col: e[5], row: e[6] };
  };

  // Challenge: type the element (name or symbol). makeQ gives {q, z, why?} at level 1 Easy, 2 Medium, 3 Hard; ok() is the checker.
  const shells = e => { const out = []; e[7].split(' ').forEach(t => { const n = +t[0]; out[n - 1] = (out[n - 1] || 0) + +t.slice(2); }); return out; };
  const MAIN = PT.slice(0, 20), byZ = z => PT[z - 1];
  TT.ptb = {
    PT, shells,
    ok: (q, v) => { const t = String(v).trim().toLowerCase(), e = byZ(q.z); return !!t && (t === e[1].toLowerCase() || t === e[2].toLowerCase() || (e[2] === 'Aluminium' && t === 'aluminum') || (e[2] === 'Sulfur' && t === 'sulphur')); },
    makeQ(lv) {
      if (lv === 1) {
        const e = TT.pick(MAIN.concat([26, 29, 30, 47, 79, 82, 53].map(byZ)));
        return TT.rint(0, 1) ? { q: `What is the symbol for ${e[2].toLowerCase()}?`, z: e[0] } : { q: `Which element has the symbol ${e[1]}?`, z: e[0] };
      }
      if (lv === 2) {
        const e = TT.pick(PT.slice(0, 36)), main = e[5] <= 2 || e[5] >= 13;
        return TT.rint(0, 1) || !main ? { q: `Which element has atomic number ${e[0]}?`, z: e[0] } : { q: `Which element is in Group ${e[5]}, Period ${e[6]}?`, z: e[0] };
      }
      const k = TT.pick(['shell', 'state', 'ion', 'nucleon', 'more']);
      if (k === 'shell') {
        const e = TT.pick(MAIN.slice(2)), sh = shells(e);
        return { q: `Which element's atoms have ${sh.length} occupied electron shells and ${sh.at(-1)} electron${sh.at(-1) > 1 ? 's' : ''} in the outer shell?`, z: e[0], why: `${e[2]}: ${sh.join('.')}.` };
      }
      if (k === 'state') return TT.pick([{ q: 'Which element in Period 4 is a liquid at room temperature?', z: 35, why: 'Bromine (Br) is the liquid halogen.' },
        { q: 'Which element in Period 6 is a liquid metal at room temperature?', z: 80, why: 'Mercury (Hg).' },
        { q: 'Which element in Period 3 is a gas with 7 outer electrons?', z: 17, why: 'Chlorine: 2.8.7.' },
        { q: 'Which element in Period 2 is a gas with 5 outer electrons?', z: 7, why: 'Nitrogen: 2.5.' },
        { q: 'Which Group 14 element in Period 3 is a metalloid?', z: 14, why: 'Silicon sits on the staircase.' },
        { q: 'Which element in Period 4 is a gas at room temperature?', z: 36, why: 'Krypton is the only gas in Period 4; bromine is a liquid.' }]);
      if (k === 'ion') {
        const [z, c] = TT.pick([[11, 1], [12, 2], [13, 3], [8, -2], [9, -1], [7, -3], [19, 1], [20, 2], [16, -2], [17, -1]]), e = byZ(z), n = z - c, g = byZ(n), sup = d => (Math.abs(d) > 1 ? '⁰¹²³'[Math.abs(d)] : '') + (d > 0 ? '⁺' : '⁻');
        return { q: `Which noble gas has atoms with the same number of electrons as the ${e[1]}${sup(c)} ion?`, z: n, why: `${e[1]}${sup(c)} has ${z} − (${c}) = ${n} electrons, like ${g[2].toLowerCase()}.` };
      }
      if (k === 'nucleon') {
        const e = TT.pick(MAIN.slice(1)), A = Math.round(+e[3]);
        return { q: `An atom has nucleon number ${A} and ${A - e[0]} neutrons. Which element is it?`, z: e[0], why: `Protons = ${A} − ${A - e[0]} = ${e[0]}: ${e[2].toLowerCase()}.` };
      }
      const b = TT.pick([[2, 'helium'], [10, 'neon'], [18, 'argon']]), d = TT.pick([1, 2, -1, -2].filter(x => b[0] + x >= 1)), e = byZ(b[0] + d);
      return { q: `Which element has ${Math.abs(d)} ${d > 0 ? 'more' : 'fewer'} proton${Math.abs(d) > 1 ? 's' : ''} than ${b[1]}?`, z: e[0], why: `${b[0]} ${d > 0 ? '+' : '−'} ${Math.abs(d)} = ${e[0]}: ${e[2].toLowerCase()}.` };
    }
  };

  TT.tools.ptable = {
    name: 'Full periodic table', subject: 'Science', level: 'Sec 1–4',
    blurb: 'All 118 elements: tap one for its mass, group, configuration and shells, colour by family, and search by name or symbol.',
    mount(el) {
      el.innerHTML = '';
      const wrap = document.createElement('div');
      const style = document.createElement('style');
      style.textContent = `.pt-grid{display:grid;grid-template-columns:repeat(18,minmax(24px,1fr));gap:3px;max-width:960px;overflow-x:auto;padding-bottom:2px}
        .pt-c{position:relative;aspect-ratio:1;border:1.5px solid #14161f;border-radius:6px;padding:2px;font:600 11px/1.1 Nunito,sans-serif;color:#14161f;cursor:pointer;display:flex;flex-direction:column;justify-content:center;align-items:center;min-width:0;background:#fff}
        .pt-st{position:absolute;top:2px;right:4px;font:700 10px Nunito,sans-serif;font-style:normal;opacity:.75}.pt-c b{font:700 15px Fredoka,sans-serif}.pt-c.on{outline:3px solid #14161f;outline-offset:-3px}
        .pt-gap{grid-column:span 3}.pt-lab{font:600 11px Nunito,sans-serif;opacity:.7;align-self:center;text-align:center;grid-column:span 2}
        .pt-info{border:2px solid var(--line);border-radius:14px;padding:12px 14px;margin:12px 0;max-width:600px}
        .pt-info h3{font:600 22px Fredoka,sans-serif;margin:0 0 6px}.pt-info p{margin:4px 0;font-size:15px}
        .pt-leg{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0;font-size:13px}.pt-leg span{border:1px solid #14161f;border-radius:6px;padding:2px 8px;color:#14161f}
        .pt-stair{max-width:760px;font-size:14px;border-left:4px solid #9be8b0;padding:6px 10px;margin:10px 0}.pt-song{font-size:15px;margin:12px 0}.pt-song a{color:var(--blue);font-weight:700}`;
      wrap.appendChild(style);
      const p = document.createElement('p'); p.textContent = 'Tap an element. S, L and G show whether it is a solid, liquid or gas at 25 °C. Atomic masses are rounded; use the mass for working out moles.'; wrap.appendChild(p);
      const q = document.createElement('input'); q.placeholder = 'Search by name or symbol'; q.setAttribute('aria-label', 'Search elements'); q.style.cssText = 'max-width:300px;margin-bottom:8px'; wrap.appendChild(q);
      const grid = document.createElement('div'); grid.className = 'pt-grid'; grid.setAttribute('role', 'grid'); wrap.appendChild(grid);
      const leg = document.createElement('div'); leg.className = 'pt-leg';
      [['non', 'Nonmetals (incl. halogens)'], ['mtd', 'Metalloids'], ['nob', 'Noble gases'], ['alk', 'Alkali metals'], ['alke', 'Alkaline earth metals'], ['tra', 'Transition metals'], ['pos', 'Post-transition metals'], ['lan', 'Lanthanides'], ['act', 'Actinides']].forEach(([k, label]) => { const s = document.createElement('span'); s.textContent = label; s.style.background = COL[k]; leg.appendChild(s); });
      const stair = document.createElement('p'); stair.className = 'pt-stair';
      stair.innerHTML = '<b>The staircase:</b> the metalloids sit along the staircase. Elements to the <i>right</i> of it are nonmetals; elements to the <i>left</i> are metals (except hydrogen).';
      wrap.appendChild(stair);
      wrap.appendChild(leg);
      const info = document.createElement('div'); info.className = 'pt-info'; info.setAttribute('aria-live', 'polite'); wrap.appendChild(info);
      const ch = document.createElement('div'); ch.className = 'card'; ch.style.maxWidth = '600px';
      ch.innerHTML = `<b>Challenge</b><p id="ptb-q">Press New challenge.</p><div class="row"><label for="ptb-a" style="margin:0">Element</label><input id="ptb-a" placeholder="name or symbol" autocapitalize="off" spellcheck="false" style="max-width:200px"><button id="ptb-chk">Check</button><button class="pri" id="ptb-new">New challenge</button>${TT.levelSel('ptb')}</div><p id="ptb-r" aria-live="polite"></p>`;
      wrap.appendChild(ch);
      const song = document.createElement('p'); song.className = 'pt-song';
      song.append('Learn the order to a tune: ');
      const a = document.createElement('a'); a.href = 'https://www.youtube.com/watch?v=rz4Dd1I_fX0'; a.target = '_blank'; a.rel = 'noopener'; a.textContent = '“The Periodic Table Song (2018 Update)” on YouTube';
      song.appendChild(a); wrap.appendChild(song);
      el.appendChild(wrap);

      const cells = new Map();
      const show = e => {
        info.replaceChildren();
        const h = document.createElement('h3'); h.textContent = `${e[1]}  ${e[2]}`; info.appendChild(h);
        const st = { gas: 'Gas', liquid: 'Liquid', solid: 'Solid' }[e[8]] || 'Not known';
        const lines = [['State at room temperature (25 °C)', st], ['Atomic number', e[0]], ['Relative atomic mass (Ar)', e[3]], ['Class', CLASSES[e[4]]], ['Electron configuration', e[7] || 'not known'], ['Place', e[0] >= 57 && e[0] <= 71 ? 'Lanthanide (f-block)' : e[0] >= 89 && e[0] <= 103 ? 'Actinide (f-block)' : `period ${e[6]}, group ${e[5]}`]];
        lines.forEach(([k, v]) => { const pr = document.createElement('p'); pr.textContent = `${k}: ${v}`; info.appendChild(pr); });
      };
      const pick = e => { cells.forEach(c => c.classList.remove('on')); const c = cells.get(e[0]); if (c) c.classList.add('on'); show(e); };
      PT.forEach(e => {
        const { col, row } = place(e);
        const c = document.createElement('button'); c.type = 'button'; c.className = 'pt-c';
        c.style.gridColumn = String(col); c.style.gridRow = String(row); c.style.background = COL[e[4]];
        const z = document.createElement('small'); z.textContent = e[0]; const s = document.createElement('b'); s.textContent = e[1]; const n = document.createElement('small'); n.textContent = e[2];
        const sg = document.createElement('i'); sg.className = 'pt-st'; sg.textContent = { solid: 'S', liquid: 'L', gas: 'G' }[e[8]] || '?'; sg.title = 'At 25 °C: ' + ({ solid: 'solid', liquid: 'liquid', gas: 'gas' }[e[8]] || 'not known');
        c.append(z, s, n, sg);
        c.setAttribute('aria-label', `${e[2]}, ${e[1]}, number ${e[0]}`);
        c.onclick = () => pick(e);
        cells.set(e[0], c); grid.appendChild(c);
      });
      const lab = document.createElement('div'); lab.className = 'pt-lab'; lab.textContent = '57–71'; lab.style.gridColumn = '1 / span 2'; lab.style.gridRow = '9';
      const lab2 = document.createElement('div'); lab2.className = 'pt-lab'; lab2.textContent = '89–103'; lab2.style.gridColumn = '1 / span 2'; lab2.style.gridRow = '10';
      grid.append(lab, lab2);
      q.oninput = () => {
        const t = q.value.trim().toLowerCase();
        cells.forEach((c, z) => { const e = PT.find(x => x[0] === z); c.style.opacity = !t || e[2].toLowerCase().includes(t) || e[1].toLowerCase() === t ? '1' : '0.2'; });
      };
      let cq = null; const $ = id => ch.querySelector('#' + id);
      $('ptb-new').onclick = () => { cq = TT.ptb.makeQ(TT.level('ptb')); $('ptb-q').textContent = cq.q; $('ptb-a').value = ''; $('ptb-r').textContent = ''; $('ptb-a').focus(); };
      const check = () => {
        if (!cq) return; const e = PT[cq.z - 1], ok = TT.ptb.ok(cq, $('ptb-a').value);
        $('ptb-r').textContent = ok ? `Correct! ${e[2]} (${e[1]}).${cq.why ? ' ' + cq.why : ''}` : 'Not yet. Tap elements in the table to check their facts, then try again.';
        $('ptb-r').className = ok ? 'ok' : 'bad'; if (ok) pick(e);
      };
      $('ptb-chk').onclick = check; $('ptb-a').onkeydown = e => { if (e.key === 'Enter') check(); };
      pick(PT[0]);
    }
  };

  // Printable worksheet question (worksheet.js): answer is the element's name and symbol.
  TT.qmakers.ptable = { make: lv => { const c = TT.ptb.makeQ(lv), e = PT[c.z - 1]; return { q: c.q, a: `${e[2]} (${e[1]})` + (c.why ? ' — ' + c.why : '') }; } };
})(globalThis.TT = globalThis.TT || {});
