
module.exports = () => ({
  usuarios: [
    {
      id: 1,
      nombre: "Luz Marina",
      apellido: "Restrepo Ospina",
      tipoDocumento: "CC",
      numeroDocumento: "1020304050",
      fechaNacimiento: "1988-03-14",
      email: "luzmarina.restrepo@demo.com",
      telefono: "3001234567",
      password: "Demo1234",
      rol: "cliente",
      esMenor: false,
      tutorId: null,
      fechaRegistro: "2026-11-01"
    },
    {
      id: 2,
      nombre: "Jhon Fredy",
      apellido: "Cardona Arango",
      tipoDocumento: "CC",
      numeroDocumento: "79856321",
      fechaNacimiento: "1975-09-02",
      email: "jhonfredy.cardona@demo.com",
      telefono: "3109876543",
      password: "Demo1234",
      rol: "cliente",
      esMenor: false,
      tutorId: null,
      fechaRegistro: "2026-11-01"
    },
    {
      id: 3,
      nombre: "Valentina",
      apellido: "Restrepo Zuluaga",
      tipoDocumento: "TI",
      numeroDocumento: "1098765432",
      fechaNacimiento: "2011-05-20",
      email: "valentina.restrepo@demo.com",
      telefono: "3204567890",
      password: "Demo1234",
      rol: "cliente",
      esMenor: true,
      tutorId: 1,
      fechaRegistro: "2026-11-05"
    }
  ],

  cuentas: [
    {
      id: 1,
      usuarioId: 1,
      numero: "4001-0000-0001",
      tipo: "ahorros",
      moneda: "COP",
      saldo: 6000000,
      estado: "activa",
      fechaApertura: "2026-11-02",
      limiteRetiroDiario: 2000000
    },
    {
      id: 2,
      usuarioId: 1,
      numero: "4002-0000-0002",
      tipo: "corriente",
      moneda: "COP",
      saldo: 680000,
      estado: "activa",
      fechaApertura: "2026-11-02",
      limiteRetiroDiario: 3000000
    },
    {
      id: 3,
      usuarioId: 2,
      numero: "4001-0000-0003",
      tipo: "ahorros",
      moneda: "COP",
      saldo: 1115000,
      estado: "activa",
      fechaApertura: "2026-11-03",
      limiteRetiroDiario: 2000000
    },
    {
      id: 4,
      usuarioId: 2,
      numero: "4001-0000-0004",
      tipo: "ahorros",
      moneda: "COP",
      saldo: 250000,
      estado: "bloqueada",
      motivoBloqueo: "Reporte de pérdida de tarjeta débito",
      fechaBloqueo: "2026-11-29",
      fechaApertura: "2026-11-04",
      limiteRetiroDiario: 2000000
    },
    {
      id: 5,
      usuarioId: 3,
      numero: "4003-0000-0005",
      tipo: "ahorros_juvenil",
      moneda: "COP",
      saldo: 290000,
      estado: "activa",
      fechaApertura: "2026-11-05",
      limiteRetiroDiario: 100000
    }
  ],

  
  movimientos: [
    { id: 1, cuentaId: 1, fecha: "2026-11-02T09:15:00", tipo: "deposito", naturaleza: "credito", monto: 2500000, saldoPosterior: 2500000, descripcion: "Consignación de apertura", referencia: "DEP-0001" },
    { id: 2, cuentaId: 2, fecha: "2026-11-02T09:40:00", tipo: "deposito", naturaleza: "credito", monto: 1200000, saldoPosterior: 1200000, descripcion: "Consignación de apertura", referencia: "DEP-0002" },
    { id: 3, cuentaId: 3, fecha: "2026-11-03T11:05:00", tipo: "deposito", naturaleza: "credito", monto: 1800000, saldoPosterior: 1800000, descripcion: "Consignación de apertura", referencia: "DEP-0003" },
    { id: 4, cuentaId: 4, fecha: "2026-11-04T14:20:00", tipo: "deposito", naturaleza: "credito", monto: 300000, saldoPosterior: 300000, descripcion: "Consignación de apertura", referencia: "DEP-0004" },
    { id: 5, cuentaId: 5, fecha: "2026-11-05T10:00:00", tipo: "deposito", naturaleza: "credito", monto: 150000, saldoPosterior: 150000, descripcion: "Consignación de apertura hecha por la mamá (tutora)", referencia: "DEP-0005" },
    { id: 6, cuentaId: 1, fecha: "2026-11-10T08:30:00", tipo: "transferencia_enviada", naturaleza: "debito", monto: 200000, saldoPosterior: 2300000, descripcion: "Mesada para Valentina", referencia: "TRF-0001", cuentaContraparteId: 5 },
    { id: 7, cuentaId: 5, fecha: "2026-11-10T08:30:00", tipo: "transferencia_recibida", naturaleza: "credito", monto: 200000, saldoPosterior: 350000, descripcion: "Mesada de Luz Marina Restrepo", referencia: "TRF-0001", cuentaContraparteId: 1 },
    { id: 8, cuentaId: 3, fecha: "2026-11-15T16:45:00", tipo: "pago", naturaleza: "debito", monto: 185000, saldoPosterior: 1615000, descripcion: "Pago recibo de la luz", referencia: "PAG-0001" },
    { id: 9, cuentaId: 2, fecha: "2026-11-20T12:10:00", tipo: "retiro", naturaleza: "debito", monto: 400000, saldoPosterior: 800000, descripcion: "Retiro en cajero automático", referencia: "RET-0001" },
    { id: 10, cuentaId: 3, fecha: "2026-11-25T18:00:00", tipo: "transferencia_enviada", naturaleza: "debito", monto: 500000, saldoPosterior: 1115000, descripcion: "Pago arriendo del local a Luz Marina Restrepo", referencia: "TRF-0002", cuentaContraparteId: 1 },
    { id: 11, cuentaId: 1, fecha: "2026-11-25T18:00:00", tipo: "transferencia_recibida", naturaleza: "credito", monto: 500000, saldoPosterior: 2800000, descripcion: "Arriendo del local pagado por Jhon Fredy Cardona", referencia: "TRF-0002", cuentaContraparteId: 3 },
    { id: 12, cuentaId: 4, fecha: "2026-11-28T19:25:00", tipo: "retiro", naturaleza: "debito", monto: 50000, saldoPosterior: 250000, descripcion: "Retiro en cajero automático", referencia: "RET-0002" },
    { id: 13, cuentaId: 1, fecha: "2026-12-01T07:00:00", tipo: "deposito", naturaleza: "credito", monto: 3200000, saldoPosterior: 6000000, descripcion: "Abono de nómina", referencia: "DEP-0006" },
    { id: 14, cuentaId: 5, fecha: "2026-12-03T15:30:00", tipo: "pago", naturaleza: "debito", monto: 60000, saldoPosterior: 290000, descripcion: "Compra en la papelería del colegio", referencia: "PAG-0002" },
    { id: 15, cuentaId: 2, fecha: "2026-12-05T10:50:00", tipo: "pago", naturaleza: "debito", monto: 120000, saldoPosterior: 680000, descripcion: "Pago recibo de internet y TV", referencia: "PAG-0003" }
  ],


  estadosCuenta: [
    { id: 1, cuentaId: 1, periodo: "2026-11", fechaCorte: "2026-11-30", saldoInicial: 0, totalCreditos: 3000000, totalDebitos: 200000, saldoFinal: 2800000, cantidadMovimientos: 3 },
    { id: 2, cuentaId: 2, periodo: "2026-11", fechaCorte: "2026-11-30", saldoInicial: 0, totalCreditos: 1200000, totalDebitos: 400000, saldoFinal: 800000, cantidadMovimientos: 2 },
    { id: 3, cuentaId: 3, periodo: "2026-11", fechaCorte: "2026-11-30", saldoInicial: 0, totalCreditos: 1800000, totalDebitos: 685000, saldoFinal: 1115000, cantidadMovimientos: 3 },
    { id: 4, cuentaId: 4, periodo: "2026-11", fechaCorte: "2026-11-30", saldoInicial: 0, totalCreditos: 300000, totalDebitos: 50000, saldoFinal: 250000, cantidadMovimientos: 2 },
    { id: 5, cuentaId: 5, periodo: "2026-11", fechaCorte: "2026-11-30", saldoInicial: 0, totalCreditos: 350000, totalDebitos: 0, saldoFinal: 350000, cantidadMovimientos: 2 }
  ]
});
