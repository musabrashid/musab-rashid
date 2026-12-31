const WEATHER_URL =
  "https://api.open-meteo.com/v1/forecast?latitude=41.85&longitude=-87.65&current=temperature_2m,weather_code&temperature_unit=fahrenheit&timezone=America%2FChicago";

/** WMO codes for snowfall, snow grains and snow showers. */
const SNOW_CODES = [71, 73, 75, 77, 85, 86];

let snowing = false;

/** Whether it was snowing the last time the weather was fetched. */
export const isSnowingInChicago = () => snowing;

/** The current temperature in Chicago, in whole degrees Fahrenheit. */
export async function fetchChicagoTemperature() {
  try {
    const response = await fetch(WEATHER_URL);
    if (!response.ok) throw new Error("weather unavailable");
    const { current } = (await response.json()) as {
      current?: { temperature_2m?: number; weather_code?: number };
    };
    snowing = SNOW_CODES.includes(current?.weather_code ?? -1);
    const degrees = current?.temperature_2m;
    return typeof degrees === "number" ? Math.round(degrees) : null;
  } catch (error) {
    snowing = false;
    throw error;
  }
}
