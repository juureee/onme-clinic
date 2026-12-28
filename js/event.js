document.addEventListener("DOMContentLoaded", () => {
    
    /* ========================================
       Event
    ======================================== */

    const eventWrapper = document.querySelector(
        ".event-swiper .swiper-wrapper"
    );

    const eventProcedureIds = {
        1: 1,
        2: 5,
        3: 8,
        4: 25,
        5: 17,
        6: 10,
        7: 15,
        8: 27
    };

    /* Event Card */
    if (eventWrapper && typeof eventData !== "undefined") {
        eventData.forEach((item) => {
            const priceProcedure = typeof procedureData !== "undefined"
                ? procedureData.find(
                    (procedure) => procedure.id === eventProcedureIds[item.id]
                )
                : null;
            const originalPrice = priceProcedure?.originalPrice || "정상가 정보 없음";

            /* 카드 생성 */
            const slide = document.createElement("div");

            slide.className = "swiper-slide";

            slide.innerHTML = `
            <article
                class="event-card"
                data-event-id="${item.id}"
                tabindex="0"
                role="button"
                aria-label="${item.title} 이벤트. 정상가 ${originalPrice}, 할인가 ${item.price}. 상세 보기">

                <div class="event-card__image">
                    <img
                        src="${item.thumb}"
                        alt="${item.title}"
                        loading="lazy">
                </div>

                <div class="event-card__info">
                    <h3 class="event-card__title">${item.title}</h3>
                    <div class="event-card__prices">
                        <del>${originalPrice}</del>
                        <strong>${item.price}</strong>
                    </div>
                </div>

            </article>
        `;

            eventWrapper.appendChild(slide);
        });
    }

    /* Swiper */
    if (eventWrapper && typeof Swiper !== "undefined") {
        const eventPaginationCurrent = document.querySelector(".event-pagination strong");

        const eventPrevButton = document.querySelector('.event-pagination__prev');
        const eventNextButton = document.querySelector('.event-pagination__next');
        const eventPaginationTotal = document.querySelector(".event-pagination span");

        const eventSwiper = new Swiper(".event-swiper", {

            // swiper options
            slidesPerView: 1.2,
            spaceBetween: 16,
            speed: 500,
            watchOverflow: true,
            navigation: {
                prevEl: eventPrevButton,
                nextEl: eventNextButton
            },
            breakpoints: {
                768: {
                    slidesPerView: 3,
                    spaceBetween: 20
                },
                1024: {
                    slidesPerView: 4,
                    spaceBetween: 22
                },
                1280: {
                    slidesPerView: 5,
                    spaceBetween: 20
                },
                1600: {
                    slidesPerView: 5,
                    spaceBetween: 20
                }
            },

            on: {
                init: function () {
                    if (!eventPaginationCurrent || !eventPaginationTotal) {
                        return;
                    }

                    const total = this.slides.length;

                    eventPaginationCurrent.textContent = String(
                        this.realIndex + 1
                    ).padStart(2, "0");

                    eventPaginationTotal.textContent =
                        `/ ${String(total).padStart(2, "0")}`;
                },

                slideChange: function () {
                    if (!eventPaginationCurrent) {
                        return;
                    }

                    eventPaginationCurrent.textContent = String(
                        this.realIndex + 1
                    ).padStart(2, "0");
                }
            }

        });
    }

    /* Event Modal */
    const modal = document.querySelector("#eventModal");

    if (modal && typeof eventData !== "undefined") {

        const modalImage = modal.querySelector(".event-modal__image");
        const modalTitle = modal.querySelector(".event-modal__title");

        const modalPeriod = modal.querySelector(".event-modal__period");
        const modalAnesthesiaTime = modal.querySelector(".event-modal__anesthesia-time");
        const modalRecovery = modal.querySelector(".event-modal__recovery");
        const modalDescription = modal.querySelector(".event-modal__description");
        const modalCautionList = modal.querySelector(".event-modal__caution-list");

        const modalPrice = modal.querySelector(".event-modal__price-value");

        const selectButton = modal.querySelector(".event-modal__select");

        const closeButton = modal.querySelector(".event-modal__close");
        const dim = modal.querySelector(".event-modal__dim");


        /* 모달 오픈 */
        const openEventModal = (eventId) => {

            const selectedEvent = eventData.find(
                (item) => item.id === Number(eventId)
            );

            if (!selectedEvent) {
                return;
            }

            modal.querySelector(".event-modal__dialog").scrollTop = 0;

            modalImage.src = selectedEvent.thumb;
            modalImage.alt = selectedEvent.title;
            modal.dataset.eventId = String(eventId);

            modalTitle.textContent = selectedEvent.title;
            modalDescription.innerHTML = selectedEvent.description.join('<br>');

            modalPeriod.textContent = selectedEvent.period;
            modalAnesthesiaTime.textContent = selectedEvent.anesthesiaTime;
            modalRecovery.textContent = selectedEvent.recovery;
            modalCautionList.replaceChildren(
                ...selectedEvent.caution.map((item) => {
                    const cautionItem = document.createElement('li');
                    cautionItem.textContent = item.replace(/^·\s*/, '');
                    return cautionItem;
                })
            );

            modalPrice.textContent = selectedEvent.price;

            modal.classList.add("is-open");

            modal.setAttribute("aria-hidden", "false");

            document.body.classList.add("is-modal-open");

        };

        /* 모달 닫기 */
        const closeEventModal = () => {

            modal.classList.remove("is-open");

            modal.setAttribute("aria-hidden", "true");

            document.body.classList.remove("is-modal-open");

        };

        /* 카드 클릭 */
        const eventCards = document.querySelectorAll(".event-card");

        eventCards.forEach((card) => {

            card.addEventListener("click", () => {

                openEventModal(card.dataset.eventId);

            });
        });

        /* 닫기 버튼 */
        closeButton.addEventListener(
            "click",
            closeEventModal
        );

        /* dim */
        dim.addEventListener(
            "click",
            closeEventModal
        );

        /* 시술 선택 */
        selectButton.addEventListener("click", () => {
            const procedureId = eventProcedureIds[Number(modal.dataset.eventId)];
            closeEventModal();
            if (procedureId) window.ClinicApp.selectProcedureAndScroll(procedureId);
        });

        /* ESC */
        document.addEventListener("keydown", (e) => {

            if (
                e.key === "Escape" &&
                modal.classList.contains("is-open")
            ) {

                closeEventModal();

            }

        });
    }


    /* ========================================
       Monthly Pick Slider
    ======================================== */

    const monthlyWrapper = document.querySelector(".monthly-swiper .swiper-wrapper");

    if (monthlyWrapper && typeof procedureData !== "undefined") {
        const monthlyPicks = [
            {
                procedureId: 2,
                title: "자연유착 쌍꺼풀",
                imageDesktop: "img/monthly/monthly_banner_01.jpg",
                imageMobile: "img/monthly/monthly_banner_01_mobile.jpg",
                description: "개인의 눈 구조 및 쌍커풀 라인을 고려하여 자연스러운 라인에 맞춰 디자인하고, 자연유착 방식으로 풀림과 흉터 부담을 줄이는 쌍꺼풀 수술입니다.",
                tags: ["자연스러운 라인", "풀림 걱정 최소화", "1:1 맞춤 눈 디자인", "전문의 집도 섬세한 수술"]
            },
            {
                procedureId: 24,
                title: "슈링크 유니버스 300샷",
                imageDesktop: "img/monthly/monthly_banner_02.jpg",
                imageMobile: "img/monthly/monthly_banner_02_mobile.jpg",
                description: "슈링크 유니버스는 기존 슈링크의 업그레이드되어 나온 2세대 버전의 리프팅으로, 노멀·MP 모드를 활용해 피부 탄력과 얼굴 라인을 촘촘하게 관리합니다.",
                tags: ["2배 빠른 리프팅", "빈틈 없는 탄력 밀착", "통증 부담 적은 케어", "빠른 일상 복귀"]
            },
            {
                procedureId: 29,
                title: "여드름 개선치료 골드 PTT",
                imageDesktop: "img/monthly/monthly_banner_03.jpg",
                imageMobile: "img/monthly/monthly_banner_03_mobile.jpg",
                description: "골드 PTT란 특수설계된 나노 골드 입자를 초음파로 모공과 피지선에 전달한 후, 레이저 빛을 열로 바꿔 피지선에 작용하는 광열 치료입니다.",
                tags: ["피지선 선택 파괴", "여드름 재발 최소화", "표피 손상 없는 케어", "통증·자극 부담 완화"]
            }
        ];

        monthlyPicks.forEach((pick) => {
            const procedure = procedureData.find(
                (item) => item.id === pick.procedureId
            );

            if (!procedure) return;

            const slide = document.createElement("div");
            slide.className = "swiper-slide";

            const card = document.createElement("article");
            card.className = "monthly-card";

            const imageWrap = document.createElement("div");
            imageWrap.className = "monthly-card__image";

            const picture = document.createElement("picture");
            const mobileSource = document.createElement("source");
            mobileSource.media = "(max-width: 767px)";
            mobileSource.srcset = pick.imageMobile || pick.imageDesktop;

            const image = document.createElement("img");
            image.src = pick.imageDesktop;
            image.alt = pick.title;
            image.loading = "lazy";
            picture.appendChild(mobileSource);
            picture.appendChild(image);
            imageWrap.appendChild(picture);

            const content = document.createElement("div");
            content.className = "monthly-card__content";

            const badge = document.createElement("span");
            badge.className = "monthly-card__badge";
            badge.textContent = "이번 달 한정 특별가";

            const title = document.createElement("h2");
            title.className = "monthly-card__title";
            title.textContent = pick.title;

            const description = document.createElement("p");
            description.className = "monthly-card__description";
            description.textContent = pick.description;

            const treatmentNotes = document.createElement("div");
            treatmentNotes.className = "monthly-card__treatment-notes";

            const noteItems = [
                { label: "시술 시간", value: procedure.time || "상담 후 안내" },
                { label: "마취", value: procedure.anesthesiaTime },
                { label: "회복", value: procedure.recovery }
            ];

            noteItems.forEach((noteItem) => {
                if (!noteItem.value) return;

                const note = document.createElement("span");
                note.className = "monthly-card__treatment-note";
                note.textContent = `${noteItem.label} · ${noteItem.value}`;
                treatmentNotes.appendChild(note);
            });

            const tags = document.createElement("div");
            tags.className = "monthly-card__tags";
            pick.tags.forEach((tagText) => {
                const tag = document.createElement("span");
                tag.textContent = tagText;
                tags.appendChild(tag);
            });

            const offer = document.createElement("div");
            offer.className = "monthly-card__offer";
            const prices = document.createElement("div");
            prices.className = "monthly-card__prices";
            prices.innerHTML = `
                <span>정상가</span><del>${procedure.originalPrice || "상담 후 안내"}</del>
                <span>이벤트가</span><strong>${procedure.price}</strong>
            `;

            const discount = document.createElement("span");
            discount.className = "monthly-card__discount";
            discount.textContent = procedure.discount || "특가";
            offer.append(prices, discount);

            const button = document.createElement("button");
            button.type = "button";
            button.className = "monthly-card__button";
            button.dataset.procedureId = procedure.id;
            button.textContent = "이벤트 상담 신청";

            content.append(badge, title, description, treatmentNotes, tags, offer, button);
            card.append(imageWrap, content);
            slide.appendChild(card);
            monthlyWrapper.appendChild(slide);
        });
    }

    const monthlySwiperElement = document.querySelector(".monthly-swiper");

    if (monthlySwiperElement && monthlyWrapper && typeof Swiper !== "undefined") {
        new Swiper(monthlySwiperElement, {
            
            // swiper options
            slidesPerView: 1,
            speed: 600,
            loop: monthlyWrapper.children.length > 1,
            autoHeight: true,
            autoplay: monthlyWrapper.children.length > 1
                ? {
                    delay: 6500,
                    disableOnInteraction: false,
                    pauseOnMouseEnter: true
                }
                : false,
            pagination: {
                el: ".monthly-pagination",
                clickable: true
            }
        });
    }

});
