(function (root) {
  const labels = {
    pending: "รอรับออเดอร์",
    accepted: "รับออเดอร์แล้ว",
    cooking: "กำลังปรุง",
    serving: "กำลังนำมาเสิร์ฟ",
    cancelled: "ยกเลิกแล้ว",
  };

  root.restaurantOrderStatus = order => {
    if (order && order.paidAt) return { label: "เสร็จสิ้น", key: "paid", complete: true };

    const status = order && typeof order.status === "string" ? order.status : "";
    const knownStatus = Object.prototype.hasOwnProperty.call(labels, status);
    return {
      label: knownStatus ? labels[status] : "ไม่ทราบสถานะ",
      key: knownStatus ? status : "unknown",
      complete: false,
    };
  };
})(window);
