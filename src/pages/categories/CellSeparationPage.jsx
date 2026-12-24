import React from "react";
import CategoryPage from "../CategoryPage.jsx";
export default function CellSeparationPage(props) { return <CategoryPage {...props} config={{ title: "Máy chiết tách tế bào", mark: "CELL", keys: ["cells"], description: "Các giải pháp tách chiết và xử lý tế bào phục vụ hoạt động chuyên môn.", related: [{ title: "Máy xét nghiệm", path: "/collections/may-xet-nghiem" }] }} />; }
