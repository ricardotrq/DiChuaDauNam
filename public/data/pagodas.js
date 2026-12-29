// Dữ liệu các điểm chùa theo Tỉnh/Thành -> Xã/Phường
// Mặc định ưu tiên tải trước Tỉnh Đồng Tháp

window.PAGODA_DATA = [
  {
    provinceId: "dong-thap",
    provinceName: "Tỉnh Đồng Tháp",
    wards: [
      {
        wardId: "dt-hoa-tan",
        wardName: "Xã Hòa Tân (Châu Thành)",
        pagodas: [
          {
            id: "dt-phuoc-kien",
            name: "Chùa Phước Kiển (Chùa Lá Sen)",
            address: "Xã Hòa Tân, Huyện Châu Thành, Tỉnh Đồng Tháp",
            established: "Trước năm 1847",
            description: "Ngôi cổ tự nổi tiếng bậc nhất Đồng Tháp với ao sen vua lá khổng lồ, không gian thanh tịnh, linh thiêng đầu xuân.",
            tags: ["Nổi tiếng", "Cổ tự", "Ao Sen Vua"]
          }
        ]
      },
      {
        wardId: "dt-p2-sadec",
        wardName: "Phường 2 (TP. Sa Đéc)",
        pagodas: [
          {
            id: "dt-kien-an-cung",
            name: "Chùa Kiến An Cung (Chùa Ông Quách)",
            address: "Đường Phan Bội Châu, Phường 2, TP. Sa Đéc, Đồng Tháp",
            established: "1924",
            description: "Di tích lịch sử văn hóa cấp quốc gia mang kiến trúc cung đình tinh xảo, là điểm cầu bình an, tài lộc đầu năm của người dân Sa Đéc.",
            tags: ["Di tích Quốc gia", "Kiến trúc cổ"]
          },
          {
            id: "dt-thien-hau-sadec",
            name: "Chùa Bà Thiên Hậu Sa Đéc",
            address: "Phường 2, TP. Sa Đéc, Đồng Tháp",
            established: "Thế kỷ 19",
            description: "Ngôi chùa linh thiêng nằm bên dòng sông Sa Đéc, thu hút đông đảo thiện nam tín nữ đến dâng hương cầu thuận buồm xuôi gió.",
            tags: ["Linh thiêng", "Cầu bình an"]
          }
        ]
      },
      {
        wardId: "dt-p1-sadec",
        wardName: "Phường 1 (TP. Sa Đéc)",
        pagodas: [
          {
            id: "dt-kim-hue",
            name: "Chùa Kim Huê",
            address: "Đường Nguyễn Tất Thành, Phường 1, TP. Sa Đéc, Đồng Tháp",
            established: "1806",
            description: "Một trong những ngôi chùa cổ nhất vùng đất Sa Đéc, mang vẻ đẹp trang nghiêm, u tịch và đậm dấu ấn Phật giáo Nam Bộ.",
            tags: ["Cổ tự", "Lâu đời"]
          },
          {
            id: "dt-phuoc-hung",
            name: "Chùa Phước Hưng (Chùa Hương)",
            address: "Đường Hùng Vương, Phường 1, TP. Sa Đéc, Đồng Tháp",
            established: "1838",
            description: "Tọa lạc giữa trung tâm TP. Sa Đéc, nổi bật với nghệ thuật chạm khắc gỗ tinh tế và không khí lễ Phật ấm cúng dịp Tết.",
            tags: ["Trung tâm", "Chạm khắc cổ"]
          }
        ]
      },
      {
        wardId: "dt-p3-sadec",
        wardName: "Phường 3 (TP. Sa Đéc)",
        pagodas: [
          {
            id: "dt-buu-quang-sadec",
            name: "Chùa Bửu Quang",
            address: "Phường 3, TP. Sa Đéc, Đồng Tháp",
            established: "1930",
            description: "Chánh điện khang trang, khuôn viên rộng rãi nhiều cây xanh, nơi Phật tử thường về tụng kinh cầu an đầu năm.",
            tags: ["Thanh tịnh", "Cầu an"]
          }
        ]
      },
      {
        wardId: "dt-tan-quy-dong",
        wardName: "Phường Tân Quy Đông (TP. Sa Đéc)",
        pagodas: [
          {
            id: "dt-phuoc-hue-sadec",
            name: "Chùa Phước Huệ",
            address: "Phường Tân Quy Đông, TP. Sa Đéc, Đồng Tháp",
            established: "1920",
            description: "Gần Làng Hoa Sa Đéc rực rỡ sắc xuân, thuận tiện cho du khách vừa vãn cảnh hoa vừa lễ Phật cầu duyên lành.",
            tags: ["Gần Làng Hoa", "Du xuân"]
          }
        ]
      },
      {
        wardId: "dt-tan-khanh-dong",
        wardName: "Xã Tân Khánh Đông (TP. Sa Đéc)",
        pagodas: [
          {
            id: "dt-long-khanh-sadec",
            name: "Chùa Long Khánh",
            address: "Xã Tân Khánh Đông, TP. Sa Đéc, Đồng Tháp",
            established: "1952",
            description: "Ngôi chùa làng yên bình mang đậm nét mộc mạc miền Tây sông nước.",
            tags: ["Yên bình"]
          }
        ]
      },
      {
        wardId: "dt-p1-caolanh",
        wardName: "Phường 1 (TP. Cao Lãnh)",
        pagodas: [
          {
            id: "dt-buu-lam",
            name: "Chùa Bửu Lâm",
            address: "Đường Lý Thường Kiệt, Phường 1, TP. Cao Lãnh, Đồng Tháp",
            established: "1892",
            description: "Ngôi chùa lớn tại trung tâm thành phố Cao Lãnh, có không gian chánh điện trang nghiêm, tôn tượng Phật Thích Ca uy nghi.",
            tags: ["Trung tâm Cao Lãnh", "Cổ tự"]
          },
          {
            id: "dt-phuoc-lam-cl",
            name: "Chùa Phước Lâm",
            address: "Phường 1, TP. Cao Lãnh, Đồng Tháp",
            established: "1945",
            description: "Điểm sinh hoạt Phật giáo quen thuộc của người dân nội ô Cao Lãnh mỗi độ xuân về.",
            tags: ["Phật giáo Bắc Tông"]
          }
        ]
      },
      {
        wardId: "dt-p2-caolanh",
        wardName: "Phường 2 (TP. Cao Lãnh)",
        pagodas: [
          {
            id: "dt-hoa-long",
            name: "Tổ Đình Hòa Long",
            address: "Đường Hùng Vương, Phường 2, TP. Cao Lãnh, Đồng Tháp",
            established: "1927",
            description: "Tổ đình danh tiếng của Phật giáo tỉnh Đồng Tháp, kiến trúc uy nghi, mỗi dịp đầu năm đều tổ chức đại lễ cầu quốc thái dân an.",
            tags: ["Tổ đình", "Trang nghiêm"]
          }
        ]
      },
      {
        wardId: "dt-p3-caolanh",
        wardName: "Phường 3 (TP. Cao Lãnh)",
        pagodas: [
          {
            id: "dt-an-phuoc-cl",
            name: "Chùa An Phước",
            address: "Phường 3, TP. Cao Lãnh, Đồng Tháp",
            established: "1960",
            description: "Ngôi chùa khang trang, khuôn viên sạch đẹp, là nơi Phật tử địa phương thường xuyên chiêm bái.",
            tags: ["Cầu bình an"]
          }
        ]
      },
      {
        wardId: "dt-p4-caolanh",
        wardName: "Phường 4 (TP. Cao Lãnh)",
        pagodas: [
          {
            id: "dt-tam-bao-cl",
            name: "Chùa Tam Bảo",
            address: "Phường 4, TP. Cao Lãnh, Đồng Tháp",
            established: "1958",
            description: "Nổi bật với kiến trúc hài hòa và không gian thờ tự thanh tịnh giữa lòng thành phố.",
            tags: ["Thanh tịnh"]
          }
        ]
      },
      {
        wardId: "dt-hoa-an",
        wardName: "Xã Hòa An (TP. Cao Lãnh)",
        pagodas: [
          {
            id: "dt-hung-thien",
            name: "Chùa Hưng Thiền",
            address: "Xã Hòa An, TP. Cao Lãnh, Đồng Tháp",
            established: "1970",
            description: "Ngôi chùa nổi tiếng với tôn tượng Phật Quan Âm cao lớn và không gian tu học yên tĩnh giữa vườn cây xanh mát.",
            tags: ["Nổi tiếng", "Vườn thiền"]
          },
          {
            id: "dt-buu-phuoc-ha",
            name: "Chùa Bửu Phước",
            address: "Xã Hòa An, TP. Cao Lãnh, Đồng Tháp",
            established: "1955",
            description: "Chùa làng cổ kính, ấm cúng tình đạo vị của bà con xã Hòa An.",
            tags: ["Cổ kính"]
          }
        ]
      },
      {
        wardId: "dt-my-hoa-tm",
        wardName: "Xã Mỹ Hòa (Tháp Mười)",
        pagodas: [
          {
            id: "dt-truc-lam-tm",
            name: "Thiền Viện Trúc Lâm Tháp Mười",
            address: "Xã Mỹ Hòa, Huyện Tháp Mười, Đồng Tháp",
            established: "2016",
            description: "Công trình Phật giáo đồ sộ mang kiến trúc Thiền phái Trúc Lâm Yên Tử giữa vùng Đồng Tháp Mười bát ngát hương sen.",
            tags: ["Thiền viện", "Kiến trúc lớn", "Hương sen"]
          }
        ]
      },
      {
        wardId: "dt-tan-kieu-tm",
        wardName: "Xã Tân Kiều (Tháp Mười)",
        pagodas: [
          {
            id: "dt-thap-linh",
            name: "Chùa Tháp Linh (Khu Di Tích Gò Tháp)",
            address: "Xã Tân Kiều, Huyện Tháp Mười, Đồng Tháp",
            established: "Thế kỷ 19",
            description: "Nằm trong quần thể di tích quốc gia đặc biệt Gò Tháp, mang giá trị lịch sử - tâm linh sâu sắc của vùng đất Sen Hồng.",
            tags: ["Gò Tháp", "Di tích", "Linh thiêng"]
          }
        ]
      },
      {
        wardId: "dt-an-thanh-hn",
        wardName: "Phường An Thạnh (TP. Hồng Ngự)",
        pagodas: [
          {
            id: "dt-giac-nguyen",
            name: "Chùa Giác Nguyên",
            address: "Phường An Thạnh, TP. Hồng Ngự, Đồng Tháp",
            established: "1954",
            description: "Ngôi chùa lớn và trang nghiêm tại vùng biên giới Hồng Ngự, đông đảo Phật tử đến lễ Phật đầu năm.",
            tags: ["TP. Hồng Ngự", "Trang nghiêm"]
          },
          {
            id: "dt-phuoc-thanh-hn",
            name: "Chùa Phước Thành",
            address: "Phường An Thạnh, TP. Hồng Ngự, Đồng Tháp",
            established: "1962",
            description: "Không gian ấm áp, thanh tịnh, nổi tiếng với các hoạt động thiện nguyện đầu xuân.",
            tags: ["Thiện nguyện"]
          }
        ]
      },
      {
        wardId: "dt-lap-vo",
        wardName: "Thị trấn Lấp Vò (Lấp Vò)",
        pagodas: [
          {
            id: "dt-long-phuoc-lv",
            name: "Chùa Long Phước",
            address: "Thị trấn Lấp Vò, Huyện Lấp Vò, Đồng Tháp",
            established: "1948",
            description: "Chánh điện uy nghiêm, là nơi gửi gắm ước nguyện an lành của người dân huyện Lấp Vò.",
            tags: ["Cầu an"]
          },
          {
            id: "dt-phuoc-quang-lv",
            name: "Chùa Phước Quang",
            address: "Thị trấn Lấp Vò, Huyện Lấp Vò, Đồng Tháp",
            established: "1965",
            description: "Khuôn viên thoáng đãng, rợp bóng cây bồ đề xanh mát.",
            tags: ["Thanh tịnh"]
          }
        ]
      },
      {
        wardId: "dt-lai-vung",
        wardName: "Thị trấn Lai Vung (Lai Vung)",
        pagodas: [
          {
            id: "dt-hoi-khanh-lv",
            name: "Chùa Hội Khánh",
            address: "Thị trấn Lai Vung, Huyện Lai Vung, Đồng Tháp",
            established: "1936",
            description: "Ngôi chùa truyền thống giữa xứ sở quýt hồng Lai Vung, mang nét đẹp cổ kính và an nhiên.",
            tags: ["Xứ quýt hồng", "Cổ kính"]
          }
        ]
      },
      {
        wardId: "dt-my-tho-cl",
        wardName: "Thị trấn Mỹ Thọ (Huyện Cao Lãnh)",
        pagodas: [
          {
            id: "dt-buu-hung-mt",
            name: "Chùa Bửu Hưng",
            address: "Thị trấn Mỹ Thọ, Huyện Cao Lãnh, Đồng Tháp",
            established: "1940",
            description: "Điểm chiêm bái quen thuộc của Phật tử huyện Cao Lãnh mỗi dịp đầu năm mới.",
            tags: ["Truyền thống"]
          }
        ]
      },
      {
        wardId: "dt-tram-chim",
        wardName: "Thị trấn Tràm Chim (Tam Nông)",
        pagodas: [
          {
            id: "dt-giac-lam-tn",
            name: "Chùa Giác Lâm (Tam Nông)",
            address: "Thị trấn Tràm Chim, Huyện Tam Nông, Đồng Tháp",
            established: "1968",
            description: "Gần Vườn Quốc gia Tràm Chim, không gian rộng mở, thanh bình giữa thiên nhiên.",
            tags: ["Gần Tràm Chim", "Yên bình"]
          }
        ]
      },
      {
        wardId: "dt-thanh-binh",
        wardName: "Thị trấn Thanh Bình (Thanh Bình)",
        pagodas: [
          {
            id: "dt-phuoc-thien-tb",
            name: "Chùa Phước Thiện",
            address: "Thị trấn Thanh Bình, Huyện Thanh Bình, Đồng Tháp",
            established: "1959",
            description: "Ngôi chùa gắn bó mật thiết với đời sống tâm linh người dân vùng sông Tiền.",
            tags: ["Sông Tiền"]
          }
        ]
      }
    ]
  },
  {
    provinceId: "an-giang",
    provinceName: "Tỉnh An Giang",
    wards: [
      {
        wardId: "ag-nui-sam",
        wardName: "Phường Núi Sam (TP. Châu Đốc)",
        pagodas: [
          {
            id: "ag-chua-hang",
            name: "Chùa Phước Điền (Chùa Hang)",
            address: "Phường Núi Sam, TP. Châu Đốc, An Giang",
            established: "1840",
            description: "Ngôi cổ tự tựa lưng vào triền Núi Sam hùng vĩ, nổi tiếng linh thiêng và cảnh quan tuyệt đẹp.",
            tags: ["Núi Sam", "Di tích Quốc gia"]
          },
          {
            id: "ag-tay-an",
            name: "Chùa Tây An Cổ Tự",
            address: "Chân Núi Sam, Phường Núi Sam, TP. Châu Đốc, An Giang",
            established: "1847",
            description: "Kiến trúc giao thoa độc đáo giữa nghệ thuật Ấn Độ và kiến trúc cổ truyền Việt Nam.",
            tags: ["Cổ tự", "Kiến trúc độc đáo"]
          }
        ]
      },
      {
        wardId: "ag-an-hao",
        wardName: "Xã An Hảo (TX. Tịnh Biên)",
        pagodas: [
          {
            id: "ag-van-linh",
            name: "Chùa Vạn Linh (Núi Cấm)",
            address: "Khu du lịch Núi Cấm, Xã An Hảo, TX. Tịnh Biên, An Giang",
            established: "1927",
            description: "Nằm trên đỉnh Thiên Cấm Sơn mây phủ, sở hữu Bảo tháp Quan Âm 9 tầng uy nghi.",
            tags: ["Núi Cấm", "Cảnh đẹp"]
          }
        ]
      }
    ]
  },
  {
    provinceId: "can-tho",
    provinceName: "TP. Cần Thơ",
    wards: [
      {
        wardId: "ct-my-khanh",
        wardName: "Xã Mỹ Khánh (Phong Điền)",
        pagodas: [
          {
            id: "ct-truc-lam-pn",
            name: "Thiền Viện Trúc Lâm Phương Nam",
            address: "Xã Mỹ Khánh, Huyện Phong Điền, TP. Cần Thơ",
            established: "2014",
            description: "Ngôi thiền viện lớn bậc nhất miền Tây với kiến trúc thời Lý - Trần bằng gỗ lim quý.",
            tags: ["Thiền viện", "Nổi tiếng"]
          }
        ]
      },
      {
        wardId: "ct-tan-an",
        wardName: "Phường Tân An (Q. Ninh Kiều)",
        pagodas: [
          {
            id: "ct-ong-cantho",
            name: "Chùa Ông Cần Thơ",
            address: "Đường Hai Bà Trưng, Phường Tân An, Q. Ninh Kiều, TP. Cần Thơ",
            established: "1894",
            description: "Nằm ngay Bến Ninh Kiều, nổi tiếng với vòng nhang lớn treo cao và không khí lễ hội đầu năm rực rỡ.",
            tags: ["Bến Ninh Kiều", "Di tích Quốc gia"]
          }
        ]
      }
    ]
  },
  {
    provinceId: "tp-hcm",
    provinceName: "TP. Hồ Chí Minh",
    wards: [
      {
        wardId: "hcm-p12-q10",
        wardName: "Phường 12 (Quận 10)",
        pagodas: [
          {
            id: "hcm-viet-nam-quoc-tu",
            name: "Việt Nam Quốc Tự",
            address: "244 Đường 3/2, Phường 12, Quận 10, TP. Hồ Chí Minh",
            established: "1964",
            description: "Trung tâm hành chánh - văn hóa Phật giáo TP.HCM với bảo tháp 13 tầng uy nghi.",
            tags: ["Bảo tháp 13 tầng", "Trang nghiêm"]
          }
        ]
      },
      {
        wardId: "hcm-p14-q3",
        wardName: "Phường 14 (Quận 3)",
        pagodas: [
          {
            id: "hcm-vinh-nghiem",
            name: "Chùa Vĩnh Nghiêm",
            address: "339 Nam Kỳ Khởi Nghĩa, Phường 14, Quận 3, TP. Hồ Chí Minh",
            established: "1964",
            description: "Ngôi chùa tiêu biểu của Phật giáo Việt Nam hiện đại, đông đảo Phật tử đến cầu an mỗi dịp Tết.",
            tags: ["Nổi tiếng", "Cầu an"]
          }
        ]
      }
    ]
  }
];
