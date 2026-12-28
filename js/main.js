window.ClinicApp = window.ClinicApp || {};
window.ClinicApp.selectedProcedures = new Set();

document.addEventListener("DOMContentLoaded", () => {

    /* Header Button */
    const headerReserve = document.querySelector(".header__reserve");

    if (headerReserve) {
        headerReserve.addEventListener("click", (e) => {
            e.preventDefault();

            const procedureSection = document.querySelector("#procedure");

            if (procedureSection) {
                procedureSection.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            }
        });
    }


    /* Floating Contact Menu */
    const contactDemoModal = document.querySelector('.contact-demo-modal');
    const contactDemoMessage = document.querySelector('.contact-demo-modal__message');
    const contactDemoCloseButtons = document.querySelectorAll(
        '.contact-demo-modal__dim, .contact-demo-modal__close, .contact-demo-modal__confirm'
    );
    let contactDemoTrigger = null;

    function closeContactDemoModal() {
        contactDemoModal.classList.remove('is-open');
        contactDemoModal.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('is-contact-demo-open');
        if (contactDemoTrigger) contactDemoTrigger.focus();
    }

    document.querySelectorAll('[data-contact-demo]').forEach((button) => {
        button.addEventListener('click', () => {
            contactDemoTrigger = button;
            contactDemoMessage.textContent = button.dataset.contactDemo === 'phone'
                ? '현재 전화 상담은 이용할 수 없습니다.'
                : '연결된 카카오톡 상담 채널이 없습니다.';
            contactDemoModal.classList.add('is-open');
            contactDemoModal.setAttribute('aria-hidden', 'false');
            document.body.classList.add('is-contact-demo-open');
            document.querySelector('.contact-demo-modal__close').focus();
        });
    });

    contactDemoCloseButtons.forEach((button) => {
        button.addEventListener('click', closeContactDemoModal);
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && contactDemoModal.classList.contains('is-open')) {
            closeContactDemoModal();
        }
    });
});