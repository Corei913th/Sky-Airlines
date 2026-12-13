# Image prompts (Gemini)

Save each picture in `frontend/public/photos/` under the file name given (JPG, under 300 KB). The interface shows a
gradient until the file exists.

## Common style (paste before every prompt)

> Photorealistic travel photograph, natural daylight, soft warm colours with a clear blue sky, shallow depth of field
> where it makes sense, shot on a full-frame camera. No text, no logo, no watermark, no illustration, no 3D render.
> People look candid, with natural skin and hands; no posed smiles at the camera.

## Home hero (portrait 4:5, 1200×1500)

| File | Prompt |
| :-- | :-- |
| `hero-1.jpg` | Hot-air balloons at sunrise over a rocky valley |
| `hero-2.jpg` | Wooden pier leading to a turquoise lagoon |
| `hero-3.jpg` | White houses with blue domes above the sea |
| `hero-4.jpg` | Mountain lake reflecting snowy peaks |

## Categories (square, 600×600, subject centred: shown in a circle)

| File | Prompt |
| :-- | :-- |
| `cat-plage.jpg` | Sandy beach with two deck chairs and a parasol |
| `cat-aventure.jpg` | Orange sand dunes with a single trail of footsteps |
| `cat-culture.jpg` | Ancient temple with tiered roofs |
| `cat-hiver.jpg` | Wooden cabin among snowy pine trees |
| `cat-sejour.jpg` | Quiet guesthouse with a terrace in green countryside |
| `cat-ville.jpg` | City skyline at dusk across the water |

## Destinations (landscape 3:2, 1200×800)

| File | Prompt |
| :-- | :-- |
| `dest-paris.jpg` | Paris, Eiffel Tower seen from the Seine in the golden hour |
| `dest-dubai.jpg` | Dubai skyline with Burj Khalifa at sunset |
| `dest-istanbul.jpg` | Istanbul, mosque domes and ferries on the Bosphorus |
| `dest-yaounde.jpg` | Yaoundé, green hills and city centre with red earth roads, Cameroon |
| `dest-abidjan.jpg` | Abidjan, Plateau district towers across the Ébrié lagoon |
| `dest-dakar.jpg` | Dakar coastline with colourful fishing pirogues |
| `dest-casablanca.jpg` | Casablanca, Hassan II mosque by the ocean |
| `dest-bruxelles.jpg` | Brussels, Grand-Place in soft morning light |

## Wide pictures (16:9, 1920×1080)

| File | Prompt |
| :-- | :-- |
| `trust.jpg` | Terrace with two chairs overlooking a calm Mediterranean bay |
| `cta.jpg` | Airliner wing above a sea of clouds at sunset, seen from the window |

## Sign-in pages (portrait 3:4, 1200×1600, subject in the upper half: text covers the bottom)

| File | Prompt |
| :-- | :-- |
| `auth-login.jpg` | A Cameroonian family reuniting with a hug in a bright airport arrivals hall |
| `auth-signup.jpg` | A young Black couple looking at a departure board, carrying backpacks |
| `auth-sky.jpg` | Airliner climbing into a clear sky, seen from below |

## Brand logos (do not generate them)

Take the official files from each brand's media page and save them in `frontend/public/logos/`:
`mtn-momo.svg`, `orange-money.svg`, `visa.svg`, `mastercard.svg` (PNG with transparent background also works).
