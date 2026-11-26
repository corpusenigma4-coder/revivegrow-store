# Análisis de forex y oro para scalping/intradía

Fecha: 26-11-2026. Análisis histórico; **no garantiza resultados futuros** y no es asesoría financiera.

## Datos y método
- **Fuente**: velas de 1 minuto (precio bid) de HistData.com, de enero de 2025 a octubre de 2026.
  Unos 2,7 millones de velas de EUR/USD, GBP/USD, USD/JPY y XAU/USD (oro).
- **Elección sin trampas**: los parámetros de cada estrategia se eligen solo con datos de 2025
  y se comprueban en enero-octubre de 2026, datos que la estrategia "no ha visto".
- **Ejecución simulada**:
  - Entrada en la apertura de la vela siguiente a la señal.
  - Stop y objetivo revisados minuto a minuto. Si en un mismo minuto se tocan los dos, se
    cuenta la pérdida.
- **Costes asumidos** por operación (ida y vuelta, con spread, comisión y deslizamiento):

  | | EUR/USD | GBP/USD | USD/JPY | Oro |
  |---|---|---|---|---|
  | Bajo (cuenta raw/ECN) | 0,6 pips | 0,9 pips | 0,8 pips | 0,15 $/oz |
  | Típico | 1,2 pips | 1,6 pips | 1,4 pips | 0,30 $/oz |
  | Alto | 2,0 pips | 2,5 pips | 2,2 pips | 0,50 $/oz |

  Son supuestos: hay que confirmarlos con el broker que se elija.
- **Estrategias probadas** (26 variantes por instrumento, 104 en total):
  1. Reversión Bollinger en la sesión asiática.
  2. Ruptura del rango asiático en la apertura de Londres.
  3. Momentum con cruce de EMAs a favor de la tendencia.
  4. RSI(2) extremo a favor de la tendencia.

## Comportamiento del mercado
| Instrumento | Rango diario medio | Coste típico / movimiento de una vela de 5 min | 2025 | 2026 (ene-oct) |
|---|---|---|---|---|
| EUR/USD | 73 pips | 32 % | +13,5 % | −4,9 % |
| GBP/USD | 86 pips | 36 % | +7,7 % | −0,6 % |
| USD/JPY | 119 pips | 24 % | −0,3 % | +0,7 % |
| Oro | 86,5 $ | 7 % | +65,6 % | −10,4 % |

- En todos los instrumentos, las horas de más movimiento son de 13 a 15 UTC (8 a 10 h en
  Ecuador), cuando se solapan Londres y Nueva York.
- Las de menos movimiento son de 21 a 05 UTC.
- En los pares de divisas, el coste se come entre un cuarto y un tercio del movimiento típico
  de 5 minutos. Por eso el scalping en forex es tan difícil para un minorista.

## Resultados
- **Pares de divisas**: casi todas las variantes **pierden** después de costes, en ambos
  periodos.
  - Lo único positivo en los dos periodos fueron tres variantes de USD/JPY (dos de reversión
    Bollinger y una de ruptura del rango asiático).
  - Ganaron entre 1 y 35 USD al año con 0,01 lote: es prácticamente empate.
- **Oro**: es el único instrumento con resultados positivos y coherentes en los dos periodos.
  Seis variantes de 2 estrategias.

| Estrategia en oro (0,01 lote, coste típico) | 2025 | 2026 (ene-oct) | Meses positivos | Peor mes | Riesgo por operación (mediana) |
|---|---|---|---|---|---|
| Momentum EMA 9/21, stop 2,5×ATR, objetivo 2R | +252 $ | +162 $ | 15 de 22 | −182 $ | 10 $ |
| Momentum EMA 9/21, stop 1,5×ATR, objetivo 2R | +152 $ | +274 $ | 13 de 22 | −189 $ | 6 $ |
| Ruptura rango asiático, stop = rango, objetivo 1,5R | +34 $ | +530 $ | 14 de 22 | −159 $ | 34 $ |

## Advertencias
- La ventaja es **pequeña**: el factor de beneficio está entre 1,02 y 1,10, y las pérdidas
  temporales llegaron a 300-520 USD con 0,01 lote.
- Con costes altos (0,50 $/oz) la ganancia del momentum en oro baja a la mitad.
- 2025 fue un año de tendencia excepcional en el oro (+66 %). Las estrategias de momentum
  funcionan mejor en tendencia y peor en mercados laterales.
- Al probar 104 variantes, algunas salen positivas por azar. Por eso el siguiente paso
  obligatorio es una **prueba en cuenta demo** antes de usar dinero real.

## Reproducir
```bash
python3 download.py data EURUSD,GBPUSD,USDJPY,XAUUSD 2025,202601,202602,202603,202604,202605,202606,202607,202608,202609,202610
```
```bash
python3 analyze.py data out
```
Requiere Python 3.10+, numpy y pandas.
