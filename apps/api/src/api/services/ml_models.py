import math
from typing import Dict, Any, List
import numpy as np
from sklearn.ensemble import RandomForestClassifier, GradientBoostingRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, mean_absolute_error, r2_score


class TrafficMLPredictor:
    """
    Real scikit-learn ML pipeline for Jatrisuhrit (Bangladesh Traffic Intelligence):
    1. GradientBoostingRegressor -> 15-minute ahead average speed & delay prediction
    2. RandomForestClassifier -> Congestion regime classification (low, moderate, heavy, critical)
    """

    def __init__(self) -> None:
        self.speed_regressor = GradientBoostingRegressor(
            n_estimators=120, max_depth=4, learning_rate=0.08, random_state=42
        )
        self.congestion_classifier = RandomForestClassifier(
            n_estimators=100, max_depth=8, random_state=42
        )
        self.metrics: Dict[str, Any] = {}
        self._train_models()

    def _generate_dhaka_corridor_dataset(self, n_samples: int = 2400):
        rng = np.random.default_rng(42)

        hours = rng.integers(0, 24, size=n_samples)
        is_weekend = rng.integers(0, 2, size=n_samples)  # Fri/Sat in Bangladesh
        rain_mm = rng.exponential(scale=1.5, size=n_samples) * (rng.random(n_samples) < 0.28)
        vehicle_count = rng.integers(15, 220, size=n_samples)
        bus_rickshaw_ratio = rng.uniform(0.15, 0.72, size=n_samples)
        incident_active = (rng.random(n_samples) < 0.12).astype(int)

        # Peak hours in Dhaka: 8-11 AM and 4-8 PM on weekdays
        is_morning_peak = ((hours >= 8) & (hours <= 11) & (is_weekend == 0)).astype(float)
        is_evening_peak = ((hours >= 16) & (hours <= 20) & (is_weekend == 0)).astype(float)
        peak_factor = np.maximum(is_morning_peak, is_evening_peak)

        # Realistic speed model (km/h) for Dhaka corridors
        base_speed = 46.0 - (vehicle_count * 0.13) - (peak_factor * 9.5) - (bus_rickshaw_ratio * 8.0)
        weather_penalty = np.minimum(rain_mm * 1.4, 10.0)
        incident_penalty = incident_active * 9.0
        noise = rng.normal(0, 2.2, size=n_samples)

        future_speed_kmh = np.clip(base_speed - weather_penalty - incident_penalty + noise, 5.0, 58.0)

        # Congestion class labels: 0=low, 1=moderate, 2=heavy, 3=critical
        congestion_labels = np.where(
            future_speed_kmh >= 32,
            0,
            np.where(future_speed_kmh >= 22, 1, np.where(future_speed_kmh >= 13, 2, 3)),
        )

        X = np.column_stack(
            [hours, is_weekend, rain_mm, vehicle_count, bus_rickshaw_ratio, incident_active, peak_factor]
        )
        return X, future_speed_kmh, congestion_labels

    def _train_models(self) -> None:
        X, y_speed, y_class = self._generate_dhaka_corridor_dataset()
        X_train, X_test, ys_train, ys_test, yc_train, yc_test = train_test_split(
            X, y_speed, y_class, test_size=0.2, random_state=42
        )

        self.speed_regressor.fit(X_train, ys_train)
        self.congestion_classifier.fit(X_train, yc_train)

        speed_preds = self.speed_regressor.predict(X_test)
        class_preds = self.congestion_classifier.predict(X_test)

        self.metrics = {
            "regressor_model": "GradientBoostingRegressor",
            "classifier_model": "RandomForestClassifier",
            "training_samples": int(len(X_train)),
            "test_samples": int(len(X_test)),
            "speed_mae_kmh": round(float(mean_absolute_error(ys_test, speed_preds)), 2),
            "speed_r2_score": round(float(r2_score(ys_test, speed_preds)), 3),
            "congestion_accuracy_pct": round(float(accuracy_score(yc_test, class_preds) * 100), 2),
            "features": [
                "hour_of_day",
                "is_weekend",
                "rain_mm",
                "vehicle_count",
                "mixed_traffic_ratio",
                "incident_active",
                "peak_factor",
            ],
        }

    def predict_15min(
        self,
        hour_of_day: int,
        is_weekend: bool,
        rain_mm: float,
        vehicle_count: int,
        mixed_traffic_ratio: float = 0.42,
        incident_active: bool = False,
    ) -> Dict[str, Any]:
        peak_factor = 1.0 if (not is_weekend and ((8 <= hour_of_day <= 11) or (16 <= hour_of_day <= 20))) else 0.0
        features = np.array(
            [[hour_of_day, int(is_weekend), rain_mm, vehicle_count, mixed_traffic_ratio, int(incident_active), peak_factor]]
        )

        predicted_speed = float(np.clip(self.speed_regressor.predict(features)[0], 5.0, 60.0))
        class_idx = int(self.congestion_classifier.predict(features)[0])
        probs = self.congestion_classifier.predict_proba(features)[0]
        labels = ["low", "moderate", "heavy", "critical"]
        predicted_regime = labels[class_idx] if class_idx < len(labels) else "heavy"
        confidence = float(np.max(probs))

        # Estimate delay multiplier relative to 35 km/h free-flow urban baseline
        delay_factor = round(max(1.0, 35.0 / max(predicted_speed, 5.0)), 2)

        return {
            "predicted_speed_kmh": round(predicted_speed, 1),
            "predicted_congestion": predicted_regime,
            "confidence_pct": round(confidence * 100, 1),
            "delay_multiplier": delay_factor,
            "horizon_minutes": 15,
            "peak_hour_active": bool(peak_factor),
        }


ml_predictor = TrafficMLPredictor()
