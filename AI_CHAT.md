# Переписка с AI

Инструмент: Claude Code, модель Claude Opus 5.5. Реплики приведены дословно из журнала сессии. Действия AI (команды, правки файлов) даны кратким списком, без вывода команд. Внутренние размышления модели и часть коротких промежуточных комментариев между действиями не включены.

## Пользователь

_Вложение: «Тестовое задание Frontend developer.pdf»_

Пиши аккуратный код. не пиши сложных конструкций. следуй правилам прикрепленного файла. используй React/Typescript, чистый css без библиотек, контракт мок api возьми из предоставленного документа, можешь использовать ant design

## AI

<details>
<summary>Действия AI: 1</summary>

- Bash: Inspect project folder and tool versions

</details>

Папка пустая. Беру Vite + React + TypeScript, Ant Design для контролов, обычный CSS и MSW для mock API.

<details>
<summary>Действия AI: 1</summary>

- Bash: Scaffold Vite project and install dependencies

</details>

Теперь проверю API MSW 3 и antd 6: это новые мажорные версии.

<details>
<summary>Действия AI: 23</summary>

- Bash: cd ~/Programming/test/booking; cat node_modules/msw/lib/browser/index.d.ts | head -80
- Bash: cd ~/Programming/test/booking; grep -n "deprecated" -A2 node_modules/antd/es/{modal/i
- Bash: Write the app sources, then run type check, lint, tests and build in parallel
- Bash: Fix types and write a browser check script
- Edit: src/domain/validateBooking.test.ts
- Edit: src/components/Timeline.tsx
- Bash: Show MSW shared start options
- Write: run.mjs
- Bash: Fix the MSW option name and build
- Bash: Start dev server
- Bash: Run browser scenario against dev server
- Bash: Run both halves of the browser scenario in parallel
- Bash: sed -n '/interface ConfigOptions/,/^}/p' node_modules/antd/es/message/interface.d.ts
- Read: today.png
- Read: conflict.png
- Read: mobile.png
- Read: submitting.png
- Bash: Move toast notifications to the bottom
- Read: README.md
- Write: README.md
- Bash: Run lint, tests and build in parallel
- Bash: Serve the production build
- Bash: Run both browser scenarios against the production build

</details>

Останавливаю запущенные мной серверы.

<details>
<summary>Действия AI: 3</summary>

- ToolSearch: select:TaskStop
- TaskStop: bgxd8o92j
- TaskStop: byyr1mya1

</details>

Интерфейс бронирования готов: можно выбрать дату, посмотреть расписание дня, создать, изменить и удалить бронь. Все бизнес-правила из задания соблюдаются. Для запуска: `npm install && npm run dev`.

**Стек:** React, TypeScript, Vite, Ant Design, обычный CSS. Mock API сделан на MSW по контракту из документа.

**Проверки:** 20 тестов бизнес-правил, линтер и сборка проходят. В Chrome на production-сборке я прогнал создание, редактирование, удаление, ответы `409` и `404`, пустой день, прошедшую дату, ошибку загрузки и ширину 360 px.

**С чего начать чтение кода:**
- [validateBooking.ts](src/domain/validateBooking.ts): все бизнес-правила; эту же функцию вызывают и форма, и mock-сервер.
- [bookingsApi.ts](src/api/bookingsApi.ts): сетевой слой. На реальный API он переключается переменными окружения.
- [BookingFormModal.tsx](src/components/BookingFormModal.tsx): форма и обработка конфликта.

Чтобы увидеть конфликт, создайте бронь с названием `409`: сервер ответит, что слот только что заняли. То же получится, если занять один слот из двух вкладок.

**Решения, которых нет в задании** (они описаны в [README.md](README.md), при сомнениях уточните у работодателя):
- Шаг выбора времени — 30 минут.
- Начавшуюся или прошедшую бронь нельзя редактировать, но можно удалить.
- Время берётся из браузера, а не из часового пояса офиса.

**Что осталось вам:**
1. Создать репозиторий и задеплоить проект. На Vercel команда сборки — `npm run build`, папка — `dist`.
2. Вписать в README ссылку на демо и затраченное время, там стоят `TODO`.
3. Приложить переписку с AI: команда `/export` в терминальной версии Claude Code сохранит её в файл. Ссылку на него тоже нужно добавить в README.

Из формы нельзя перенести бронь на другую дату, а тестов компонентов и e2e в репозитории нет. Это указано в README в разделе «Что не сделано».

## Пользователь

добавь nvmrc

## AI

<details>
<summary>Действия AI: 1</summary>

- Bash: Add .nvmrc and mention it in README

</details>

Добавил [.nvmrc](.nvmrc) с Node.js 24: на этой версии я собирал и проверял проект. В [README.md](README.md) дописал, что нужно выполнить `nvm use`. Если версия 24 ещё не установлена, сначала запустите `nvm install`: он тоже возьмёт версию из `.nvmrc`.

## Пользователь

исправь версию в readme файле на 24

## AI

<details>
<summary>Действия AI: 1</summary>

- Bash: Set Node.js version to 24 in README

</details>

Исправил: в [README.md](README.md#L9) теперь указан Node.js 24, как и в [.nvmrc](.nvmrc).

## Пользователь

запусти npm audit и проверь на наличие уязвимостей. залочь все зависимости

## AI

<details>
<summary>Действия AI: 1</summary>

- Bash: Audit dependencies, pin exact versions, and re-run checks

</details>

Чтобы по README ставились именно зафиксированные версии, меняю там `npm install` на `npm ci`.

<details>
<summary>Действия AI: 1</summary>

- Bash: Use npm ci in README instructions

</details>

`npm audit` не нашёл уязвимостей. Подписи всех 164 проверенных пакетов в реестре npm тоже подтверждены.

**Зависимости зафиксированы:**
- В [package.json](package.json) убраны `^` и `~`, теперь указаны точные версии. Это те же версии, что уже стояли, ничего не обновлялось.
- [package-lock.json](package-lock.json) синхронизирован с ним и фиксирует вложенные зависимости. Обязательно закоммитьте его.
- Добавлен [.npmrc](.npmrc) с `save-exact=true`: новые пакеты тоже будут записываться с точной версией.
- В [README.md](README.md) вместо `npm install` теперь `npm ci`: эта команда ставит версии строго из lock-файла.

После изменений линтер, 20 тестов и сборка проходят.

Зафиксированные версии сами не обновляются, в том числе при выходе исправлений безопасности. Поэтому `npm audit` стоит иногда запускать повторно.

## Пользователь

экспортируй нашу переписку в формате md в корень проекта

## AI

Возьму переписку из журнала сессии, чтобы текст был дословным.

<details>
<summary>Действия AI: 2</summary>

- Bash: Inspect the structure of the session log
- Bash: Export the conversation to Markdown and check it for private data

</details>

Экспорт получился, но в нём не хватает трёх моих промежуточных реплик. Ищу, как они записаны в журнале.

<details>
<summary>Действия AI: 1</summary>

- Bash: Locate the missing remarks in the session log

</details>
