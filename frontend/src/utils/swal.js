import Swal from "sweetalert2";
import "animate.css";

const customSwal = Swal.mixin({

  background: "#0f172a",
  color: "#f8fafc",

  width: "400px",

  backdrop: `
    rgba(15, 23, 42, 0.75)
  `,

  customClass: {
    popup: "rounded-[24px] p-6",
    title: "text-xl font-semibold text-white",
    htmlContainer: "text-sm text-slate-300 mt-2",

    confirmButton:
      "bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-xl font-medium transition-all duration-200 mr-3",

    cancelButton:
      "bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-xl font-medium transition-all duration-200",
  },

  buttonsStyling: false,

  showClass: {
    popup: `
      animate__animated
      animate__zoomIn
      animate__faster
    `
  },

  hideClass: {
    popup: `
      animate__animated
      animate__zoomOut
      animate__faster
    `
  }
});

export default customSwal;