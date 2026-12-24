import React from "react";
import CategoryPage from "../CategoryPage.jsx";
export default function OtherEndoscopyPage(props) { return <CategoryPage {...props} config={{ title: "Máy soi khác", mark: "ENDO", keys: ["scope"], description: "Thiết bị nội soi và máy soi chuyên dụng thuộc các nhóm thăm khám khác.", related: [{ title: "Máy nội soi", path: "/collections/may-noi-soi" }] }} />; }
