// 1. 데이터 관리
let storeData = JSON.parse(localStorage.getItem('anyang_places')) || [
    { name: "안양대학교", lat: 37.3916, lng: 126.9242, category: "기타", rating: 5.0, review: "교육의 전당" },
    { name: "안양일번가 맛집", lat: 37.4010, lng: 126.9220, category: "식당", rating: 4.5, review: "학생들이 자주 가는 곳" }
];

let map, infoWindow;
let currentMarkers = [];
let currentFilter = '전체';

// 2. 카카오 지도 로드
kakao.maps.load(function() {
    const container = document.getElementById('map');
    const options = { 
        center: new kakao.maps.LatLng(37.3916, 126.9242), 
        level: 4 
    };
    
    map = new kakao.maps.Map(container, options);
    infoWindow = new kakao.maps.InfoWindow({ zIndex: 1 });
    
    // 지도 로드 후 첫 렌더링
    render();
});

// 3. 렌더링 함수
function render() {
    if (!map) return;

    currentMarkers.forEach(m => m.setMap(null));
    currentMarkers = [];
    
    const listEl = document.getElementById('place-list');
    listEl.innerHTML = '';

    storeData.forEach((place) => {
        if (currentFilter !== '전체' && place.category !== currentFilter) return;

        const pos = new kakao.maps.LatLng(place.lat, place.lng);
        const marker = new kakao.maps.Marker({ map, position: pos });
        currentMarkers.push(marker);

        kakao.maps.event.addListener(marker, 'click', () => {
            infoWindow.setContent(`
                <div style="padding:10px; width:150px; font-family:sans-serif;">
                    <strong style="display:block;margin-bottom:5px;">${place.name}</strong>
                    <span style="color:#f39c12">★ ${place.rating}</span>
                </div>`);
            infoWindow.open(map, marker);
            map.panTo(pos);
        });

        const item = document.createElement('div');
        item.className = 'place-item';
        item.innerHTML = `
            <div class="place-name">${place.name} <span class="place-cate">${place.category}</span></div>
            <div class="place-rating">★ ${place.rating.toFixed(1)}</div>
            <div class="place-review">${place.review}</div>
        `;
        item.onclick = () => {
            map.panTo(pos);
            kakao.maps.event.trigger(marker, 'click');
        };
        listEl.appendChild(item);
    });
}

// 4. 이벤트 핸들러
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.onclick = () => {
        currentFilter = btn.getAttribute('data-cate');
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        render();
    };
});

document.getElementById('add-btn').onclick = () => {
    const name = document.getElementById('new-name').value;
    const cate = document.getElementById('new-cate').value;
    const rate = parseFloat(document.getElementById('new-rate').value);
    const review = document.getElementById('new-review').value;
    
    if (!map) return;
    const center = map.getCenter();

    if (!name || isNaN(rate)) return alert("가게 이름과 별점을 입력해주세요.");

    storeData.push({
        name, category: cate, rating: rate, review: review || "추천 맛집입니다.",
        lat: center.getLat(), lng: center.getLng()
    });
    localStorage.setItem('anyang_places', JSON.stringify(storeData));
    render();
    
    // 입력창 초기화
    document.getElementById('new-name').value = '';
    document.getElementById('new-rate').value = '';
    document.getElementById('new-review').value = '';
};

document.getElementById('loc-btn').onclick = () => {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(pos => {
            const myPos = new kakao.maps.LatLng(pos.coords.latitude, pos.coords.longitude);
            map.panTo(myPos);
            new kakao.maps.Marker({ map, position: myPos });
        }, () => alert("위치 정보를 가져올 수 없습니다."));
    }
};