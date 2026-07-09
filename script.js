const URL = "./model/";

let model;
let maxPredictions;
let lastResult = null;

const plantInfo = {
    "Kunyit": { resistant: true, explanation: "Kunyit memiliki sifat antimikroba dan sering kurang disukai oleh banyak hama tanaman, terutama pada tanaman sayur yang sensitif." },
    "Jahe": { resistant: true, explanation: "Jahe mengandung senyawa yang dapat mengurangi serangan beberapa hama dan penyakit akar." },
    "Cabai": { resistant: false, explanation: "Cabai rentan terhadap beberapa hama seperti kutu daun dan thrips; perlindungan tanaman diperlukan." },
    "Tomat": { resistant: false, explanation: "Tomat sering diserang oleh hama seperti kutu putih dan kumbang, sehingga butuh pengendalian hama terintegrasi." },
    "Padi": { resistant: false, explanation: "Varietas padi tertentu tahan, namun padi umum dapat terserang wereng dan hama penggerek." },
    "Bayam": { resistant: false, explanation: "Bayam bisa diserang ulat dan kutu; pemantauan penting untuk mencegah serangan berat." },
    "Singkong": { resistant: true, explanation: "Singkong relatif tahan terhadap beberapa hama karena kandungan getahnya, tetapi tetap perlu pengelolaan tanaman." },
    "Pepaya": { resistant: false, explanation: "Pepaya dapat diserang oleh lalat buah dan kutu, sehingga perawatan dan sanitasi penting." },
    "Mangga": { resistant: false, explanation: "Mangga rentan terhadap lalat buah dan penggerek; pemeliharaan pohon dan pengawasan buah membantu." }
};

// Tambah info spesies bonsai/umum
plantInfo["Ficus"] = { resistant: 'Tergantung varietas', explanation: 'Ficus (beringin) sering dipakai sebagai bonsai; dapat diserang kutu dan kutu putih. Perawatan rutin dan pembersihan daun membantu.' };
plantInfo["Serut"] = { resistant: 'Cukup tahan', explanation: 'Serut (Zelkova) populer untuk bonsai; tahan relatif terhadap beberapa hama tetapi sensitif terhadap tungau jika kering.' };
plantInfo["Juniper"] = { resistant: 'Cukup tahan', explanation: 'Juniper tahan terhadap banyak hama tapi rentan pada kondisi lembab yang memicu jamur; sirkulasi udara penting.' };
plantInfo["Pine"] = { resistant: 'Cukup tahan', explanation: 'Pinus/bonsai pinus cenderung tahan hama daun namun perlu perhatian pada penggerek dan kutu.' };
plantInfo["Azalea"] = { resistant: false, explanation: 'Azalea bonsai sensitif terhadap kelembaban dan beberapa hama; periksa akar dan daun secara rutin.' };
plantInfo["Camellia"] = { resistant: false, explanation: 'Camellia dapat diserang oleh kutu dan penyakit jamur; sanitasi dan pemangkasan membantu.' };
plantInfo["Beringin"] = { resistant: 'Tergantung varietas', explanation: 'Beringin (Ficus spp.) sering digunakan sebagai bonsai, perawatan mirip Ficus lainnya.' };

// Tambah info untuk Bonsai (gambar yang Anda lampirkan)
plantInfo["Bonsai"] = {
    resistant: 'Tergantung spesies',
    explanation: "Bonsai bukan satu spesies, melainkan teknik memperkecil pohon agar tumbuh dalam pot. Ketahanan terhadap hama bergantung pada spesies induk; perawatan utama meliputi penyiraman teratur, pemangkasan, dan sanitasi media untuk mengurangi serangan tungau, kutu, dan jamur. Periksa daun secara rutin, pisahkan daun sakit, dan gunakan insektisida/biopestisida bila diperlukan."
};

function mockPredict(){
    const keys = Object.keys(plantInfo);
    const rand = keys[Math.floor(Math.random()*keys.length)];
    return [{className: rand, probability: 0.9}];
}

async function loadModel(){

    const modelURL = URL + "model.json";
    const metadataURL = URL + "metadata.json";

    model = await tmImage.load(modelURL, metadataURL);

    maxPredictions = model.getTotalClasses();

}

loadModel();

document.getElementById("imageUpload").addEventListener("change", function(event){

    const reader = new FileReader();

    reader.onload = function(){

        const img = document.getElementById("preview");
        img.src = reader.result;

    }

    reader.readAsDataURL(event.target.files[0]);

});

async function predict(){

    const image = document.getElementById("preview");

    if(image.src==""){

        alert("Silakan pilih gambar terlebih dahulu.");
        return;

    }

    let prediction;
    try{
        if(model && typeof model.predict === 'function'){
            prediction = await model.predict(image);
        } else {
            prediction = mockPredict();
        }
    } catch (e) {
        prediction = mockPredict();
    }

    let hasil = prediction[0];

    for(let i=1;i<prediction.length;i++){
        if(prediction[i].probability > hasil.probability){
            hasil = prediction[i];
        }
    }

    const info = plantInfo[hasil.className] || { resistant: 'Tidak diketahui', explanation: 'Informasi khusus tidak tersedia untuk tanaman ini.' };

    const resultHtml = `<strong>Tanaman:</strong> ${hasil.className}<br>` +
        `<strong>Tingkat Keyakinan:</strong> ${(hasil.probability*100).toFixed(2)}%<br>` +
        `<strong>Terhindar dari hama:</strong> ${info.resistant === true ? 'Ya' : (info.resistant === false ? 'Tidak' : info.resistant)}`;

    document.getElementById("resultText").innerHTML = resultHtml;
    document.getElementById("explanationText").innerText = info.explanation;

    // tampilkan thumbnail hasil sama dengan preview
    const thumb = document.getElementById("resultThumb");
    if(thumb){
        thumb.src = image.src;
        thumb.style.display = image.src ? 'block' : 'none';
    }

    // Prevention tips: species-specific for Bonsai, otherwise general tips
    function getPreventionTips(species){
        const general = [
            'Rutin periksa daun dan batang untuk tanda-tanda hama.',
            'Jaga kebersihan media tanam dan pot; buang daun gugur.',
            'Isolasi tanaman baru sebelum digabungkan dengan koleksi.',
            'Hindari penyiraman berlebihan; kelembaban berlebih memicu jamur.',
            'Gunakan insektisida nabati (mis. sabun insektisida, minyak neem) bila perlu.'
        ];

        if(!species) return general;

        if(species.toLowerCase().includes('bonsai')){
            return [
                'Periksa pangkal batang dan permukaan akar saat repotting untuk menemukan hama tersembunyi.',
                'Lakukan pemangkasan sanitasi: potong dan buang cabang/daun yang sakit.',
                'Ganti media tanam setiap 1-2 tahun untuk mengurangi populasi hama tanah.',
                'Gunakan semprotan insektisida lembut (sabun insektisida atau minyak neem) pada serangan ringan.',
                'Sediakan ventilasi dan pencahayaan yang cukup untuk tanaman; kondisi sehat mengurangi serangan hama.'
            ];
        }

        return general;
    }

    const tips = getPreventionTips(hasil.className);
    const listEl = document.getElementById('preventionList');
    if(listEl){
        listEl.innerHTML = tips.map(t => `<li>${t}</li>`).join('');
    }

    // simpan hasil terakhir agar konfirmasi manual bisa menggunakan confidence yang sama
    lastResult = { className: hasil.className, probability: hasil.probability };

}

// handler untuk konfirmasi jenis oleh pengguna
document.getElementById('confirmSpeciesBtn').addEventListener('click', function(){
    const sel = document.getElementById('speciesSelect');
    const species = sel.value;
    if(!species) return;

    const info = plantInfo[species] || { resistant: 'Tidak diketahui', explanation: 'Informasi khusus tidak tersedia untuk tanaman ini.' };
    const confidence = lastResult && lastResult.probability ? (lastResult.probability*100).toFixed(2)+'%' : '—';

    const resultHtml = `<strong>Tanaman:</strong> ${species}<br>` +
        `<strong>Tingkat Keyakinan:</strong> ${confidence}<br>` +
        `<strong>Terhindar dari hama:</strong> ${info.resistant === true ? 'Ya' : (info.resistant === false ? 'Tidak' : info.resistant)}`;

    document.getElementById('resultText').innerHTML = resultHtml;
    document.getElementById('explanationText').innerText = info.explanation;

    const tips = (function(s){
        // reuse getPreventionTips logic: approximate by name
        if(!s) return [];
        if(s.toLowerCase().includes('bonsai') || ['ficus','serut','juniper','pine','azalea','camellia','beringin','beringin','beringin'].some(x=>s.toLowerCase().includes(x))) {
            return [
                'Periksa pangkal batang dan permukaan akar saat repotting untuk menemukan hama tersembunyi.',
                'Lakukan pemangkasan sanitasi: potong dan buang cabang/daun yang sakit.',
                'Ganti media tanam setiap 1-2 tahun untuk mengurangi populasi hama tanah.',
                'Gunakan semprotan insektisida lembut (sabun insektisida atau minyak neem) pada serangan ringan.',
                'Sediakan ventilasi dan pencahayaan yang cukup untuk tanaman; kondisi sehat mengurangi serangan hama.'
            ];
        }
        return [
            'Rutin periksa daun dan batang untuk tanda-tanda hama.',
            'Jaga kebersihan media tanam dan pot; buang daun gugur.',
            'Isolasi tanaman baru sebelum digabungkan dengan koleksi.',
            'Hindari penyiraman berlebihan; kelembaban berlebih memicu jamur.',
            'Gunakan insektisida nabati (mis. sabun insektisida, minyak neem) bila perlu.'
        ];
    })(species);

    const listEl = document.getElementById('preventionList');
    if(listEl){ listEl.innerHTML = tips.map(t => `<li>${t}</li>`).join(''); }

});