import React from "react";
import CategoryPage from "../CategoryPage.jsx";
export default function DigestiveEndoscopyPage(props) { return <CategoryPage {...props} config={{ title: "Máy nội soi tiêu hóa", mark: "ENDO", keys: ["scope"], description: "Các hệ thống nội soi phục vụ chẩn đoán và thăm khám đường tiêu hóa.", related: [{ title: "Máy nội soi", path: "/collections/may-noi-soi" }] }} />; }
