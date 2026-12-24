import React from "react";
import CategoryPage from "../CategoryPage.jsx";
export default function EndoscopyPage(props) { return <CategoryPage {...props} config={{ title: "Máy nội soi", mark: "ENDO", keys: ["scope"], description: "Hệ thống thiết bị nội soi và các dòng máy phục vụ thăm khám chuyên khoa.", related: [{ title: "Nội soi tiêu hóa", path: "/collections/may-noi-soi-tieu-hoa" }, { title: "Nội soi tai mũi họng", path: "/collections/may-noi-soi-tmh" }, { title: "Máy soi khác", path: "/collections/may-soi-khac" }] }} />; }
