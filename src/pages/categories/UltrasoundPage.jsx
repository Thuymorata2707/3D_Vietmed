import React from "react";
import CategoryPage from "../CategoryPage.jsx";
export default function UltrasoundPage(props) { return <CategoryPage {...props} config={{ title: "Máy siêu âm", mark: "US", keys: ["us"], description: "Hệ thống máy siêu âm chẩn đoán hình ảnh từ Alpinion, cùng danh mục máy siêu âm xách tay và thiết bị chuyên dụng.", related: [{ title: "Dòng X-CUBE", path: "/collections/may-sieu-am" }, { title: "Máy xét nghiệm", path: "/collections/may-xet-nghiem" }] }} />; }
