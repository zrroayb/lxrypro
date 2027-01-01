# Dış malzeme ve modeller

## Poly Haven

Poly Haven (https://polyhaven.com), lisans CC0 1.0: ticari kullanım serbest, isim belirtmek zorunlu değil.
Dosyalar GitHub'daki `zuujis-cc0/polyhaven-*` kopyalarından alındı; SHA-256 özetleri o depoların kendi listesiyle karşılaştırıldı.

- Ağaç ve bitki: island_tree_01, island_tree_02, searsia_lucida, othonna_cerarioides, grass_medium_02, potted_plant_01, potted_plant_02
- Kaya: boulder_01, namaqualand_boulder_02, stone_01
- Eşya: mid_century_lounge_chair, outdoor_table_chair_set_01, wooden_lantern_01, planter_pot_clay, ceramic_vase_01, ceramic_vase_03, antique_ceramic_vase_01
- Yüzey (yalnız inşaat aşaması ve toprak): concrete_block_wall, concrete_wall_008, raw_plank_wall, rocky_trail, dry_ground_rocks, aerial_grass_rock
- Gökyüzü: kloofendal_43d_clear_puresky, syferfontein_1d_clear_puresky

## Amazon Berkeley Objects

https://amazon-berkeley-objects.s3.amazonaws.com/index.html, lisans CC BY 4.0: ticari kullanım serbest, **kaynak göstermek zorunlu** (sitede Hakkımızda sayfasının altında yazıyor; bu modeller kullanıldıkça o satır kalmalı). Görüntü ve modeller: Amazon.com. Veri seti: Matthieu Guillaumin, Thomas Dideriksen, Kenan Deng, Himanshu Arora (Amazon.com), Jasmine Collins, Jitendra Malik (UC Berkeley). Değişiklik: ölçek, renk ve doku boyutu.

- Kanepe B07HZ5PF5S, koltuk B082QDSXMN, sehpa B075ZDWPHC, halı B07HSF58DN, lambader B0824FB7WR, tabure B07QFRRLG1, yatak B07HSL882C (`RENDER_DIR/abo/g/<kod>.glb`)

## Firmanın kendi fotoğrafları (`eski-site` dalı)

Ev yüzeyleri ve manzara bu fotoğraflardan kesildi (`yuzey.py`, `manzara.py`): cephe taşı, bahçe duvarı taşı, sıva, teras ve zemin taşı, ceviz ahşap, halı/kumaş dokusu; körfez manzarası iki fotoğraftan. Kullanım hakkı firmaya aittir; şablon başka bir firmaya verilecekse bu fotoğraflar değiştirilmeli.

Ev, havuz, teras, begonvil ve mobilyaların bir kısmı bu projede kodla üretildi (`house.json`, `scene.py`). Render: Blender 5.3 (`pip install bpy`), Cycles.

- **RIFE (rife-ncnn-vulkan, v4.6):** MIT. Yalnız açılış filminin ara karelerini üretmek için kullanıldı, sitede kod ya da model olarak yer almaz. https://github.com/nihui/rife-ncnn-vulkan
- **Real-ESRGAN (x2plus):** BSD-3-Clause. Yalnız açılış filminde yürüyenleri ve kendi fotoğraflarımızdan kesilen yüzeyleri netleştirmek için kullanıldı, sitede kod ya da model olarak yer almaz. https://github.com/xinntao/Real-ESRGAN
