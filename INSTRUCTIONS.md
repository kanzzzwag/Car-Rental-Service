# Коллега 1: фронтенд (Task 7)

1. git clone https://github.com/kanzzzwag/Car-Rental-Service.git  (или git pull, если уже есть)
2. Замени 3 файла в папке public: index.html, style.css, app.js
3. Команды:
   git pull
   git add public
   git commit -m "Add frontend page"
   git push

Страница откроется на http://localhost:3000 после того, как Коллега 2 запушит router.js.


## На защите
- Дизайн "парковка": каждая машина стоит на месте с номером KZ, занятые места заштрихованы
- loadCars(): fetch GET /api/cars (или ?category=SUV) и рисует карточки
- Форма: fetch POST /api/cars с заголовком Content-Type: application/json, без перезагрузки страницы
- Если сервер ответил 400, текст data.error показывается под формой
- Фильтр: кнопки (radio) меняют параметр ?category=
- escapeHtml защищает от HTML и скриптов внутри данных
