# KHABAROVSK • Open World

![Ленинградская](drive.jpg)
![Портовая](port.jpg)

Свободная игра в браузере на Three.js. Начало на Ленинградской, рядом с машиной. В меню доступны все машины, погода, графика и перемещения. Нажмите мини-карту и выберите Портовую для маршрута. При недоступном WebGL2 включается вид сверху.

Node 22. Запуск через `npm ci && npm run dev`. Статическая сборка через `npm run build`. Для Pages из main выполните `npm run branch` и включите в коммит обновлённые release.js и ресурсы из корня. Для публикации через Actions используется отдельная сборка Vite. На iPhone откройте в Safari горизонтально и выберите «На экран Домой».

## Данные

Границы в bounds.geojson. Контрольная схема в control.png. Начало координат 135.018° E, 48.588° N. Ось x направлена на восток, z на юг. Локальная аппроксимация в метрах. Прямоугольник 6656 × 12544 м. Геометрия создаётся в чанках по 192 м. Дорожный граф, контуры и высоты хранятся в памяти. Здания по замкнутым линиям OSM, высота без тегов оценочная. Реалистичность ограничена покрытием карты. Развязки сведены к единому уровню. Сглаженная поверхность не равнозначна геодезической съёмке.

Для пересборки нужны Python, osmium, scipy, numpy, rasterio, Pillow. Скачайте [PBF края](https://download.openstreetmap.fr/extracts/russia/far_eastern_federal_district/) и [тайл DEM](https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N48_00_E135_00_DEM/Copernicus_DSM_COG_10_N48_00_E135_00_DEM.tif). Запустите `python extract.py region.osm.pbf`, затем `python prepare.py dem.tif`. Между этапами используется /tmp/out. Файлы public/*.bin содержат JSON в gzip. Координаты и высоты в дециметрах. Проверка маршрута через `node check.js && node road-test.js`. Результат зависит от снимка.

OSM-derived database and control map © OpenStreetMap contributors, [ODbL 1.0](https://www.openstreetmap.org/copyright), via download.openstreetmap.fr. Contains modified Copernicus DEM data. © DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH 2014–2018 provided under COPERNICUS by the European Union and ESA. All rights reserved.

Модели, материалы и синтез звука созданы для игры. Автомобильная модель использует принципы DerevnyaRally и nivaRoblox. Three.js распространяется по лицензии MIT, см. public/THREE-LICENSE.txt.
