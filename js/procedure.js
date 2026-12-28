document.addEventListener("DOMContentLoaded", () => {

    /* ========================================
        Procedure
    ======================================== */

    /* Procedure Elements */
    const procedureList = document.querySelector('.procedure__list');
    const procedureFilterRail = document.querySelector('.procedure__filter');
    const procedureMoreWrap = document.querySelector('.procedure__more-wrap');
    const procedureMoreToggle = document.querySelector('.procedure__more-toggle');
    const procedureMoreLabel = document.querySelector('.procedure__more-label');
    const procedureMoreMenu = document.querySelector('.procedure__more-menu');
    const procedureFilters = procedureFilterRail
        ? Array.from(procedureFilterRail.querySelectorAll('button[data-category]'))
        : [];

    // 필터 변경 시에도 선택 상태를 유지하기 위한 Set
    const selectedProcedures = window.ClinicApp.selectedProcedures;

    function selectProcedureAndScroll(procedureId) {
        if (!procedureList) return;

        const allFilter = procedureFilters.find(
            (filter) => filter.dataset.category === 'all'
        );

        if (allFilter && !allFilter.classList.contains('is-active')) {
            allFilter.click();
        }

        const procedureItem = Array.from(procedureList.children).find(
            (item) => Number(item.dataset.id) === Number(procedureId)
        );
        if (!procedureItem) return;

        const checkbox = procedureItem.querySelector('input[type="checkbox"]');
        if (checkbox && !checkbox.checked) checkbox.click();

        procedureItem.scrollIntoView({
            behavior: 'smooth',
            block: 'center'
        });
    }


    window.ClinicApp.selectProcedureAndScroll = selectProcedureAndScroll;


    /* Procedure List Render */
    function renderProcedures(data) {

        // 기존 목록 초기화
        procedureList.innerHTML = '';

        data.forEach((procedure) => {

            /* Procedure Item */
            const item = document.createElement('div');
            item.classList.add('procedure-item');
            item.dataset.category = procedure.category;
            item.dataset.id = procedure.id;

            /* Summary */
            const summary = document.createElement('div');
            summary.classList.add('procedure-item__summary');

            /* Title */
            const title = document.createElement('div');
            title.classList.add('procedure-item__title');

            const label = document.createElement('label');

            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.checked = selectedProcedures.has(procedure.id);

            const checkBox = document.createElement('span');
            checkBox.classList.add('procedure-item__check');

            const name = document.createElement('span');
            name.classList.add('procedure-item__name');
            name.textContent = procedure.name;

            label.append(
                checkbox,
                checkBox,
                name
            );

            title.append(label);

            /* Checkbox */
            checkbox.addEventListener('change', () => {

                if (checkbox.checked) {
                    selectedProcedures.add(procedure.id);
                } else {
                    selectedProcedures.delete(procedure.id);
                }

                window.ClinicApp.updateStickyBooking();
                window.ClinicApp.updateBookingSheet();
                window.ClinicApp.updateBookingPayment();

            });

            /* Meta */
            const meta = document.createElement('div');
            meta.classList.add('procedure-item__meta');

            const period = document.createElement('span');
            period.classList.add('procedure-item__period');
            period.textContent = `*이벤트 기간 : ${procedure.period}*`;

            const toggle = document.createElement('button');
            toggle.type = 'button';
            toggle.classList.add('procedure-item__toggle');
            toggle.setAttribute('aria-expanded', 'false');
            toggle.setAttribute('aria-label', '상세정보 열기');
            toggle.setAttribute('aria-controls', 'procedure-detail-' + procedure.id);

            meta.append(
                period,
                toggle
            );

            summary.append(
                title,
                meta
            );

            /* Detail */
            const detail = document.createElement('div');
            detail.classList.add('procedure-item__detail');
            detail.id = 'procedure-detail-' + procedure.id;

            const detailInner = document.createElement('div');
            detailInner.classList.add('procedure-item__detail-inner');

            /* Procedure Info */
            const infoTitle = document.createElement('h3');
            infoTitle.textContent = '시술 정보';

            const info = document.createElement('div');
            info.classList.add('procedure-item__info');

            /* Anesthesia Time */
            const anesthesiaTime = document.createElement('div');

            const anesthesiaTimeTitle = document.createElement('strong');
            anesthesiaTimeTitle.textContent = '마취시간';

            const anesthesiaTimeValue = document.createElement('span');
            anesthesiaTimeValue.textContent = procedure.anesthesiaTime;

            anesthesiaTime.append(
                anesthesiaTimeTitle,
                anesthesiaTimeValue
            );

            /* Procedure Time */
            const time = document.createElement('div');

            const timeTitle = document.createElement('strong');
            timeTitle.textContent = '시술시간';

            const timeValue = document.createElement('span');
            timeValue.textContent = procedure.time;

            time.append(
                timeTitle,
                timeValue
            );

            /* Recovery */
            const recovery = document.createElement('div');

            const recoveryTitle = document.createElement('strong');
            recoveryTitle.textContent = '회복기간';

            const recoveryValue = document.createElement('span');
            recoveryValue.textContent = procedure.recovery;

            recovery.append(
                recoveryTitle,
                recoveryValue
            );


            info.append(
                anesthesiaTime,
                time,
                recovery
            );

            /* Description */
            const description = document.createElement('div');
            description.classList.add('procedure-item__text');

            const descriptionTitle = document.createElement('h3');
            descriptionTitle.textContent = '상세 설명';

            const descriptionText = document.createElement('p');
            descriptionText.innerHTML = procedure.description.join('<br>');

            description.append(
                descriptionTitle,
                descriptionText
            );

            /* Caution */
            const caution = document.createElement('div');
            caution.classList.add('procedure-item__text');

            const cautionTitle = document.createElement('h3');
            cautionTitle.textContent = '주의사항';

            const cautionList = document.createElement('ul');
            cautionList.classList.add('procedure-item__caution-list');
            procedure.caution.forEach((item) => {
                const cautionItem = document.createElement('li');
                cautionItem.textContent = item.replace(/^·\s*/, '');
                cautionList.append(cautionItem);
            });

            caution.append(
                cautionTitle,
                cautionList
            );

            /* Detail 조립 */
            detailInner.append(
                infoTitle,
                info,
                description,
                caution
            );

            detail.append(detailInner);


            /* Price */
            const price = document.createElement('div');
            price.classList.add('procedure-item__price');

            const priceStrong = document.createElement('strong');
            priceStrong.textContent = procedure.price;

            const originalPrice = document.createElement('del');
            originalPrice.textContent = procedure.originalPrice;

            const discount = document.createElement('span');
            discount.textContent = procedure.discount;

            price.append(
                priceStrong,
                originalPrice,
                discount
            );

            /* 최종 조립 */
            item.append(
                summary,
                detail,
                price
            );

            procedureList.append(item);

        });


        // 새로 생성된 아코디언에 이벤트 연결
        initProcedureAccordion();
    }


    /* Procedure Filter */
    function getProcedureFilterGroup(procedure) {
        return procedure.category || '';
    }

    function closeProcedureMoreMenu() {
        if (!procedureMoreToggle || !procedureMoreMenu) return;
        procedureMoreMenu.hidden = true;
        procedureMoreToggle.setAttribute('aria-expanded', 'false');
    }

    function updateProcedureFilterOverflow() {
        if (!procedureFilterRail || !procedureMoreWrap || !procedureMoreToggle || !procedureMoreMenu) return;

        procedureFilters.forEach((filter) => procedureFilterRail.appendChild(filter));
        procedureMoreMenu.replaceChildren();
        closeProcedureMoreMenu();
        procedureMoreWrap.hidden = true;
        procedureMoreToggle.classList.remove('is-active');
        procedureMoreLabel.textContent = '더보기';

        if (procedureFilterRail.scrollWidth <= procedureFilterRail.clientWidth) return;

        procedureMoreWrap.hidden = false;

        for (let index = procedureFilters.length - 1; index > 0; index -= 1) {
            if (procedureFilterRail.scrollWidth <= procedureFilterRail.clientWidth) break;
            procedureMoreMenu.prepend(procedureFilters[index]);
        }

        const hiddenCount = procedureMoreMenu.children.length;
        if (!hiddenCount) {
            procedureMoreWrap.hidden = true;
            return;
        }

        const selectedOverflowFilter = procedureMoreMenu.querySelector('.is-active');
        if (selectedOverflowFilter) {
            procedureMoreToggle.classList.add('is-active');
        }
    }

    updateProcedureFilterOverflow();
    window.addEventListener('resize', () => {
        window.requestAnimationFrame(updateProcedureFilterOverflow);
    });
    window.addEventListener('load', updateProcedureFilterOverflow, { once: true });

    procedureFilters.forEach((filter) => {

        filter.addEventListener('click', () => {

            const category = filter.dataset.category;
            const isOverflowFilter = filter.parentElement === procedureMoreMenu;


            // Active 상태 변경
            procedureFilters.forEach((button) => {
                button.classList.remove('is-active');
            });

            filter.classList.add('is-active');

            procedureMoreLabel.textContent = '더보기';
            procedureMoreToggle.classList.toggle('is-active', isOverflowFilter);
            closeProcedureMoreMenu();


            // 필터링
            const filteredData = category === 'all'
                ? procedureData
                : procedureData.filter((procedure) => {
                    return getProcedureFilterGroup(procedure) === category;
                });


            renderProcedures(filteredData);

        });

    });

    if (procedureMoreToggle && procedureMoreMenu) {
        procedureMoreToggle.addEventListener('click', () => {
            const isExpanded = procedureMoreToggle.getAttribute('aria-expanded') === 'true';
            procedureMoreMenu.hidden = isExpanded;
            procedureMoreToggle.setAttribute('aria-expanded', String(!isExpanded));
        });

        document.addEventListener('click', (event) => {
            if (!procedureMoreWrap.contains(event.target)) closeProcedureMoreMenu();
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') closeProcedureMoreMenu();
        });
    }


    /* Procedure Accordion */
    function initProcedureAccordion() {

        const procedureToggles = document.querySelectorAll('.procedure-item__toggle');


        procedureToggles.forEach((toggle) => {

            toggle.addEventListener('click', () => {

                const item = toggle.closest('.procedure-item');

                const isOpen = item.classList.contains('is-open');
                item.classList.toggle('is-open');

                toggle.setAttribute(
                    'aria-expanded',
                    String(!isOpen)
                );
                toggle.setAttribute(
                    'aria-label',
                    isOpen ? '상세정보 열기' : '상세정보 닫기'
                );

            });

        });

    }

    /* Initial Render */
    renderProcedures(procedureData);


    /* Monthly card CTA: select procedure */
    const monthlyWrapper = document.querySelector(".monthly-swiper .swiper-wrapper");

    if (monthlyWrapper) {
        monthlyWrapper.addEventListener('click', (event) => {
            const button = event.target.closest('.monthly-card__button');
            if (!button) return;
            selectProcedureAndScroll(button.dataset.procedureId);
        });
    }

});
