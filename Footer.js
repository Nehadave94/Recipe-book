(function () {
    const footerHTML = `
      <div class="footer-content">
        <div class="footer-policies">
          <a href="https://example.com/privacy" target="_blank" rel="noopener">Privacy Policy</a>
          <a href="https://example.com/cookies" target="_blank" rel="noopener">Cookies Policy</a>
          <a href="https://example.com/community" target="_blank" rel="noopener">Community Guidelines</a>
        </div>
        <div class="footer-logo-socials">
          <div class="footer-logo">DhritiRecipeBook</div>
          <div class="footer-socials">
            <a href="https://facebook.com" target="_blank" rel="noopener" aria-label="Facebook" class="social-icon facebook"></a>
            <a href="https://instagram.com" target="_blank" rel="noopener" aria-label="Instagram" class="social-icon instagram"></a>
            <a href="https://wa.me/1234567890" target="_blank" rel="noopener" aria-label="WhatsApp" class="social-icon whatsapp"></a>
          </div>
        </div>
        <div class="footer-contact">
          <div>Phone: +1-234-567-8901</div>
          <div>Email: contact@dhritirecipebook.com</div>
        </div>
      </div>
      <div class="footer-bottom">&copy; 2025 DhritiRecipeBook</div>
    `;

    const footerContainer = document.getElementById("footerContact");
    if (footerContainer) {
      footerContainer.innerHTML = footerHTML;
    } else {
      const footer = document.createElement("footer");
      footer.className = "footer";
      footer.id = "footerContact";
      footer.innerHTML = footerHTML;
      document.body.appendChild(footer);
    }
})();
