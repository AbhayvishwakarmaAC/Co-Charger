import Swal from "sweetalert2";

export function showAlert(message, icon = "info") {
  return Swal.fire({
    icon,
    text: message,
    confirmButtonText: "OK",
    confirmButtonColor: "#087f70",
  });
}
