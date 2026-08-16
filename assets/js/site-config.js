/*
 * Connect the registration forms before launch.
 * Example: formEndpoint: "https://formspree.io/f/your-form-id"
 * The endpoint must accept a POST request containing FormData and allow requests
 * from the deployed website's origin.
 */
window.WANGSA_SITE_CONFIG = Object.freeze({
  formEndpoint: "",
  formMethod: "POST"
});
