document.addEventListener("DOMContentLoaded", () => {

    /* ========================================
        Sticky Booking
    ======================================== */

    const selectedProcedures = window.ClinicApp.selectedProcedures;

    /* Sticky Elements */
    const stickyBooking = document.querySelector('.sticky-booking');
    const stickyCount = document.querySelector('.sticky-booking__count strong');
    const stickyTotal = document.querySelector('.sticky-booking__total strong');
    const stickyNext = document.querySelector('.sticky-booking__next');


    /* Booking Sheet Elements */
    const bookingSheet = document.querySelector('.booking-sheet');
    const bookingSheetDim = document.querySelector('.booking-sheet__dim');
    const bookingSheetClose = document.querySelectorAll('.booking-sheet__close');

    const bookingSheetList = document.querySelector('.booking-sheet__list');
    const bookingSheetTotal = document.querySelector('.booking-sheet__total strong');


    function getSelectedBookingSummary() {
        const selectedData = procedureData.filter((procedure) => {
            return selectedProcedures.has(procedure.id);
        });

        const totalPrice = selectedData.reduce((total, procedure) => {
            const price = Number(
                procedure.price.replace(/[^0-9]/g, '')
            );

            return total + price;
        }, 0);

        return { selectedData, totalPrice };
    }


    /* Sticky Update */
    function updateStickyBooking() {
        const { selectedData, totalPrice } = getSelectedBookingSummary();

        /* 선택 개수 */
        const selectedCount = selectedData.length;

        stickyCount.textContent = selectedCount;

        /* 총 금액 */
        stickyTotal.textContent =
            `${totalPrice.toLocaleString()}원`;

        /* 선택 여부에 따른 Sticky 상태 */
        if (selectedCount > 0) {

            stickyBooking.classList.add('is-active');
            stickyNext.disabled = false;

        } else {

            stickyBooking.classList.remove('is-active');
            stickyNext.disabled = true;

        }

    }


    /* Booking Sheet Update */
    function updateBookingSheet() {
        const { selectedData, totalPrice } = getSelectedBookingSummary();

        /* 선택한 시술 목록 초기화 */
        bookingSheetList.innerHTML = '';


        /* 선택한 시술 목록 */
        selectedData.forEach((procedure) => {

            const item = document.createElement('div');
            item.classList.add('booking-sheet__item');

            const name = document.createElement('strong');
            name.textContent = procedure.name;

            const price = document.createElement('span');
            price.textContent = procedure.price;

            item.append(
                name,
                price
            );

            bookingSheetList.append(item);

        });


        /* 총 금액 */
        bookingSheetTotal.textContent =
            `${totalPrice.toLocaleString()}원`;

    }


    window.ClinicApp.updateStickyBooking = updateStickyBooking;
    window.ClinicApp.updateBookingSheet = updateBookingSheet;
    window.ClinicApp.updateBookingPayment = updateBookingPayment;


    /* Booking Sheet Open */
    stickyNext.addEventListener('click', () => {

        updateBookingSheet();

        bookingSheet.classList.add('is-active');
        bookingSheet.setAttribute('aria-hidden', 'false');

    });


    /* Booking Sheet Step */
    const bookingSheetNext = document.querySelector('.booking-sheet__next');
    const bookingSheetBack = document.querySelector('.booking-sheet__back');
    const bookingPaymentTotal = document.querySelector('.booking-form__payment-total');

    function updateBookingPayment() {

        if (!bookingPaymentTotal) {
            return;
        }

        const { totalPrice } = getSelectedBookingSummary();

        bookingPaymentTotal.textContent =
            `${totalPrice.toLocaleString()}원`;
    }


    /* Step 1 → Step 2 */
    bookingSheetNext.addEventListener('click', () => {

        bookingSheet.classList.add('is-booking');

    });


    /* Step 2 → Step 1 */
    bookingSheetBack.addEventListener('click', () => {

        bookingSheet.classList.remove('is-booking');

    });


    /* Booking Sheet Close */
    function closeBookingSheet() {

        bookingSheet.classList.remove('is-active');
        bookingSheet.classList.remove('is-booking');
        bookingSheet.classList.remove('is-complete');
        bookingSheet.setAttribute('aria-hidden', 'true');

    }

    bookingSheetClose.forEach((button) => {
        button.addEventListener(
            'click',
            closeBookingSheet
        );
    });

    bookingSheetDim.addEventListener('click', closeBookingSheet);
    document.querySelector('.booking-complete__close').addEventListener('click', closeBookingSheet);


    /* ========================================
        Booking Calendar
    ======================================== */
    
    const bookingCalendarButton = document.querySelector('.booking-form__calendar');

    const bookingCalendar = document.querySelector('.booking-calendar');

    if (bookingCalendarButton && bookingCalendar) {
        bookingCalendarButton.addEventListener('click', () => {
            const isOpen = bookingCalendar.classList.contains(
                'is-open'
            );

            bookingCalendar.classList.toggle(
                'is-open',
                !isOpen
            );
        });
    }

    /* 예약 불가 날짜 및 시간 */
    const blockedBookingDates = [
        // 예: '2026-01-01'
    ];

    const blockedBookingTimes = {
        // 예: '2026-01-01': ['14:00', '14:30'],
        // 예: '2026-01-02': ['10:30']
    };


    /* 요일별 예약 시간 자동 생성 */
    function getBookingDateData(dateString) {
        const [year, month, day] = dateString.split('-').map(Number);
        const date = new Date(year, month - 1, day);
        const dayOfWeek = date.getDay();

        /* 임의로 지정한 날짜 전체 휴무 */
        if (blockedBookingDates.includes(dateString)) {
            return {
                date: dateString,
                available: false,
                times: []
            };
        }

        /* 일요일 휴무 */
        if (dayOfWeek === 0) {
            return {
                date: dateString,
                available: false,
                times: []
            };
        }

        /* 토요일 10:00~16:00, 평일 10:00~20:00 */
        const closingTime = dayOfWeek === 6 ? 16 * 60 : 20 * 60;
        const times = [];
        const unavailableTimes = blockedBookingTimes[dateString] || [];

        /* 30분 간격으로 예약 시간 생성 */
        for (let minutes = 10 * 60; minutes < closingTime; minutes += 30) {
            const hour = String(Math.floor(minutes / 60)).padStart(2, '0');
            const minute = String(minutes % 60).padStart(2, '0');
            const time = `${hour}:${minute}`;

            times.push({
                time,
                available: !unavailableTimes.includes(time)
            });
        }

        return {
            date: dateString,
            available: times.some((timeData) => timeData.available),
            times
        };
    }


    /* Booking Date */
    const bookingDates = document.querySelector('.booking-form__dates');


    /* 오늘 날짜: 브라우저의 현지 날짜 기준 */
    const today = new Date();

    /* 예약 가능 기간: 오늘부터 최대 7일, 현재 달의 마지막 날까지 */
    const sevenDayLimit = new Date(today);
    sevenDayLimit.setDate(today.getDate() + 6);

    const lastDayOfCurrentMonth = new Date(
        today.getFullYear(),
        today.getMonth() + 1,
        0
    );

    const maxBookingDate =
        sevenDayLimit < lastDayOfCurrentMonth
            ? sevenDayLimit
            : lastDayOfCurrentMonth;

    today.setHours(0, 0, 0, 0);

    /* 날짜를 YYYY-MM-DD 형식으로 변환 */
    function formatBookingDate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');

        return `${year}-${month}-${day}`;
    }

    /* 오늘부터 7일간 표시할 날짜 생성 */
    function getNextSevenBookingDates() {
        const weekDays = ['일', '월', '화', '수', '목', '금', '토'];
        const dayCount = maxBookingDate.getDate() - today.getDate() + 1;

        return Array.from({ length: dayCount }, (_, index) => {
            const date = new Date(today);
            date.setDate(today.getDate() + index);

            const dateString = formatBookingDate(date);
            const dateData = getBookingDateData(dateString);

            return {
                ...dateData,
                day: weekDays[date.getDay()],
                label: String(date.getDate())
            };
        });
    }

    /* 선택된 날짜 */
    let selectedBookingDate = null;


    /* Booking Date Render */
    function renderBookingDates() {

        if (!bookingDates) {
            return;
        }

        bookingDates.innerHTML = '';

        getNextSevenBookingDates().forEach((dateData) => {

            const dateButton = document.createElement('button');

            dateButton.type = 'button';
            dateButton.classList.add('booking-form__date');

            dateButton.dataset.date = dateData.date;


            /* 요일 */
            const day = document.createElement('span');

            day.classList.add('booking-form__date-day');
            day.textContent = dateData.day;


            /* 날짜 */
            const date = document.createElement('span');

            date.classList.add('booking-form__date-number');
            date.textContent = dateData.label;


            dateButton.append(day, date);


            /* 예약 불가 */
            if (!dateData.available) {

                dateButton.disabled = true;
                dateButton.classList.add('is-disabled');

            }


            /* 첫 번째 예약 가능 날짜 */
            if (
                selectedBookingDate === null &&
                dateData.available
            ) {
                selectedBookingDate = dateData.date;
            }

            if (selectedBookingDate === dateData.date) {
                dateButton.classList.add('is-selected');
            }


            /* 날짜 선택 */
            dateButton.addEventListener('click', function () {

                if (!dateData.available) {
                    return;
                }

                const dateButtons =
                    bookingDates.querySelectorAll(
                        '.booking-form__date'
                    );

                dateButtons.forEach((button) => {

                    button.classList.remove('is-selected');

                });

                dateButton.classList.add('is-selected');

                selectedBookingDate = dateData.date;
                selectedBookingTime = null;

                renderBookingTimes();
                renderBookingCalendar();

            });

            bookingDates.append(dateButton);

        });

    }

    /* Initial Render */
    renderBookingDates();


    /* Booking Calendar */
    const bookingCalendarDates = document.querySelector('.booking-calendar__dates');
    const bookingCalendarTitle = document.querySelector('.booking-calendar__title');
    const bookingFormMonthTitle = document.querySelector('.booking-form__month-title');

    /* Calendar 현재 연/월: 오늘 기준 */
    let calendarYear = today.getFullYear();
    let calendarMonth = today.getMonth();

    /* Booking Calendar Render */
    function renderBookingCalendar() {
        if (!bookingCalendarDates || !bookingCalendarTitle) {
            return;
        }

        bookingCalendarDates.innerHTML = '';

        /* 캘린더 제목 */
        const monthTitle =
            `${calendarYear}년 ${String(calendarMonth + 1).padStart(2, '0')}월`;

        bookingCalendarTitle.textContent = monthTitle;

        if (bookingFormMonthTitle) {
            bookingFormMonthTitle.textContent = monthTitle;
        }

        /* 해당 월의 첫 번째 요일 */
        const firstDay = new Date(
            calendarYear,
            calendarMonth,
            1
        ).getDay();

        /* 해당 월의 마지막 날짜 */
        const lastDate = new Date(
            calendarYear,
            calendarMonth + 1,
            0
        ).getDate();

        /* 첫 주 빈칸 */
        for (let i = 0; i < firstDay; i++) {
            const emptyDate = document.createElement('span');
            bookingCalendarDates.append(emptyDate);
        }

        /* 날짜 생성 */
        for (let day = 1; day <= lastDate; day++) {
            const dateButton = document.createElement('button');

            dateButton.type = 'button';
            dateButton.classList.add(
                'booking-calendar__date'
            );
            dateButton.textContent = day;

            /* YYYY-MM-DD */
            const month = String(calendarMonth + 1).padStart(
                2,
                '0'
            );

            const date = String(day).padStart(2, '0');

            const dateString =
                `${calendarYear}-${month}-${date}`;

            dateButton.dataset.date = dateString;

            /* 예약 데이터 확인 */
            const dateData = getBookingDateData(dateString);

            /* 예약 가능한 날짜인지 확인 */
            const isWithinBookingWindow =
                dateString >= formatBookingDate(today) &&
                dateString <= formatBookingDate(maxBookingDate);

            if (!isWithinBookingWindow || !dateData.available) {
                dateButton.disabled = true;
                dateButton.classList.add('is-disabled');
            }

            /* 현재 선택된 날짜 */
            if (selectedBookingDate === dateString) {
                dateButton.classList.add('is-selected');
            }

            /* 날짜 선택 */
            dateButton.addEventListener('click', () => {
                if (!isWithinBookingWindow || !dateData.available) {
                    return;
                }
                selectedBookingDate = dateString;
                selectedBookingTime = null;

                /* 기존 7일 날짜 영역 다시 표시 */
                renderBookingDates();

                /* 선택된 날짜의 시간 다시 표시 */
                renderBookingTimes();

                /* 캘린더 선택 상태 다시 표시 */
                renderBookingCalendar();
            });

            bookingCalendarDates.append(dateButton);
        }
    }

    /* Initial Calendar Render */
    renderBookingCalendar();


    /* Booking Time Elements */
    const bookingTimes = document.querySelector(
        '.booking-form__times'
    );

    /* 선택된 시간 */
    let selectedBookingTime = null;

    /* Booking Time Render */
    function renderBookingTimes() {

        if (!bookingTimes) {
            return;
        }

        bookingTimes.innerHTML = '';

        if (!selectedBookingDate) {
            return;
        }

        const selectedDateData = getBookingDateData(selectedBookingDate);

        if (!selectedDateData || selectedDateData.times.length === 0) {
            return;
        }


        /* 오전 */
        const morningTitle = document.createElement('h4');
        morningTitle.classList.add('booking-form__time-title');
        morningTitle.textContent = '오전';
        bookingTimes.append(morningTitle);

        const morningList = document.createElement('div');
        morningList.classList.add('booking-form__time-list');

        /* 오후 */
        const afternoonTitle = document.createElement('h4');
        afternoonTitle.classList.add('booking-form__time-title');
        afternoonTitle.textContent = '오후';

        const afternoonList = document.createElement('div');
        afternoonList.classList.add('booking-form__time-list');

        selectedDateData.times.forEach((timeData) => {

            const timeButton = document.createElement('button');
            timeButton.type = 'button';
            timeButton.classList.add('booking-form__time');
            timeButton.textContent = timeData.time;


            /* 예약 불가 */
            if (!timeData.available) {

                timeButton.disabled = true;
                timeButton.classList.add('is-disabled');

            }

            /* 선택된 시간 */
            if (selectedBookingTime === timeData.time) {

                timeButton.classList.add('is-selected');

            }

            /* 시간 선택 */
            timeButton.addEventListener('click', () => {

                if (!timeData.available) {
                    return;
                }

                const timeButtons = bookingTimes.querySelectorAll('.booking-form__time');

                timeButtons.forEach((button) => {
                    button.classList.remove('is-selected');
                });

                timeButton.classList.add('is-selected');

                selectedBookingTime = timeData.time;

            });

            /* 오전 / 오후 구분 */
            const hour =
                Number(timeData.time.split(':')[0]);

            if (hour < 12) {

                morningList.append(timeButton);

            } else {

                afternoonList.append(timeButton);

            }

        });

        bookingTimes.append(
            morningTitle,
            morningList,
            afternoonTitle,
            afternoonList
        );

    }


    /* Booking Demo Completion */
    const bookingSubmit = document.querySelector('.booking-form__submit');
    const bookingFeedback = document.querySelector('.booking-form__feedback');

    bookingSubmit.addEventListener('click', () => {
        const consultation = document.querySelector('input[name="consultation"]:checked');

        if (!selectedBookingDate || !selectedBookingTime || !consultation) {
            bookingFeedback.hidden = false;
            bookingFeedback.textContent = '날짜, 시간, 상담 방식을 선택해 주세요.';
            return;
        }

        bookingFeedback.hidden = true;
        bookingFeedback.textContent = '';
        bookingSheet.classList.remove('is-booking');
        bookingSheet.classList.add('is-complete');
    });

    /* Initial Render */
    renderBookingTimes();
    
});
